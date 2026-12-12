import { Router } from "express";
import { db } from "../db.js";

const router = Router();

function parseJson(value, fallback = []) {
  try { return JSON.parse(value); } catch { return fallback; }
}

router.get("/portfolio", async (_req, res) => {
  const profile = await db.get("SELECT * FROM profile WHERE id = 1");
  const projects = await db.all("SELECT * FROM projects ORDER BY sort_order, id DESC");
  const experience = await db.all("SELECT * FROM experience ORDER BY sort_order, id DESC");
  const skills = await db.all("SELECT * FROM skills ORDER BY sort_order, id");
  const certifications = await db.all("SELECT * FROM certifications ORDER BY sort_order, id DESC");
  const education = await db.all("SELECT * FROM education ORDER BY sort_order, id DESC");
  res.json({
    profile,
    projects: projects.map(p => ({ ...p, tech: parseJson(p.tech), featured: Boolean(p.featured) })),
    experience: experience.map(e => ({ ...e, description: parseJson(e.description) })),
    skills: skills.map(s => ({ ...s, items: parseJson(s.items) })),
    certifications,
    education
  });
});

router.get("/cv", async (_req, res) => {
  const row = await db.get("SELECT value FROM settings WHERE key = 'cv_path'");
  res.json({ path: row?.value || "" });
});

router.post("/contact", async (req, res) => {
  const { name, email, subject = "", message } = req.body || {};
  if (![name, email, message].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ error: "Please complete all required fields" });
  }
  if (name.length > 100 || email.length > 200 || subject.length > 150 || message.length > 5000) {
    return res.status(400).json({ error: "One or more fields are too long" });
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) return res.status(400).json({ error: "Please enter a valid email" });
  await db.run("INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
    name.trim(), email.trim(), subject.trim(), message.trim());
  res.status(201).json({ ok: true, message: "Message sent successfully" });
});

export default router;
