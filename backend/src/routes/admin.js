import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { db } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

const here = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(here, "../../uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `cv-${Date.now()}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf" || path.extname(file.originalname).toLowerCase() !== ".pdf") {
      return cb(new Error("Only PDF files are allowed"));
    }
    cb(null, true);
  }
});

const resources = {
  projects: {
    table: "projects",
    fields: ["title", "description", "tech", "link", "featured", "sort_order"],
    json: ["tech"],
    bool: ["featured"],
    required: ["title"]
  },
  experience: {
    table: "experience",
    fields: ["role", "company", "period", "location", "description", "sort_order"],
    json: ["description"],
    required: ["role", "company"]
  },
  skills: {
    table: "skills",
    fields: ["category", "items", "sort_order"],
    json: ["items"],
    required: ["category"]
  },
  certifications: {
    table: "certifications",
    fields: ["name", "issuer", "date", "details", "sort_order"],
    required: ["name"]
  },
  education: {
    table: "education",
    fields: ["degree", "institution", "period", "location", "details", "sort_order"],
    required: ["degree"]
  }
};

const toDbValue = (field, value, config) => {
  if (config.json?.includes(field)) return JSON.stringify(Array.isArray(value) ? value : []);
  if (config.bool?.includes(field)) return value ? 1 : 0;
  return value ?? "";
};

router.get("/profile", async (_req, res) => {
  res.json(await db.get("SELECT * FROM profile WHERE id = 1"));
});

router.put("/profile", async (req, res) => {
  const fields = ["name", "title", "location", "email", "phone", "linkedin", "github", "website", "summary", "about", "availability"];
  const values = fields.map(f => typeof req.body?.[f] === "string" ? req.body[f].slice(0, 5000) : "");
  await db.run(`UPDATE profile SET ${fields.map(f => `${f} = ?`).join(", ")} WHERE id = 1`, ...values);
  res.json(await db.get("SELECT * FROM profile WHERE id = 1"));
});

router.get("/messages", async (_req, res) => {
  res.json(await db.all("SELECT * FROM messages ORDER BY created_at DESC"));
});

router.patch("/messages/:id/read", async (req, res) => {
  await db.run("UPDATE messages SET read = 1 WHERE id = ?", Number(req.params.id));
  res.json({ ok: true });
});

router.delete("/messages/:id", async (req, res) => {
  await db.run("DELETE FROM messages WHERE id = ?", Number(req.params.id));
  res.json({ ok: true });
});

router.post("/upload-cv", (req, res, next) => {
  upload.single("cv")(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
}, async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Please choose a PDF file" });
  await db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('cv_path', ?)", `/uploads/${req.file.filename}`);
  res.json({ ok: true, path: `/uploads/${req.file.filename}` });
});

router.get("/cv", async (_req, res) => {
  const row = await db.get("SELECT value FROM settings WHERE key = 'cv_path'");
  res.json({ path: row?.value || "" });
});

for (const [resource, config] of Object.entries(resources)) {
  router.get(`/${resource}`, async (_req, res) => {
    const rows = await db.all(`SELECT * FROM ${config.table} ORDER BY sort_order, id DESC`);
    res.json(rows.map(row => {
      const result = { ...row };
      for (const field of config.json || []) {
        try { result[field] = JSON.parse(result[field] || "[]"); } catch { result[field] = []; }
      }
      for (const field of config.bool || []) result[field] = Boolean(result[field]);
      return result;
    }));
  });

  router.post(`/${resource}`, async (req, res) => {
    const body = req.body || {};
    if (config.required.some(field => !String(body[field] ?? "").trim())) {
      return res.status(400).json({ error: `Required: ${config.required.join(", ")}` });
    }
    const values = config.fields.map(field => toDbValue(field, body[field], config));
    const placeholders = config.fields.map(() => "?").join(", ");
    const result = await db.run(
      `INSERT INTO ${config.table} (${config.fields.join(", ")}) VALUES (${placeholders})`,
      ...values
    );
    res.status(201).json({ id: result.lastID, ...body });
  });

  router.put(`/${resource}/:id`, async (req, res) => {
    const body = req.body || {};
    if (config.required.some(field => !String(body[field] ?? "").trim())) {
      return res.status(400).json({ error: `Required: ${config.required.join(", ")}` });
    }
    const values = config.fields.map(field => toDbValue(field, body[field], config));
    await db.run(
      `UPDATE ${config.table} SET ${config.fields.map(field => `${field} = ?`).join(", ")} WHERE id = ?`,
      ...values, Number(req.params.id)
    );
    res.json({ ok: true });
  });

  router.delete(`/${resource}/:id`, async (req, res) => {
    await db.run(`DELETE FROM ${config.table} WHERE id = ?`, Number(req.params.id));
    res.json({ ok: true });
  });
}

export default router;
