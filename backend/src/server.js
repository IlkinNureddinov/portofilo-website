import "dotenv/config";
import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import session from "express-session";
import connectSqlite3 from "connect-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { initializeDatabase } from "./db.js";
import { seedDatabase } from "./seed.js";
import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const isProduction = process.env.NODE_ENV === "production";
const here = path.dirname(fileURLToPath(import.meta.url));
const SQLiteStore = connectSqlite3(session);

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  if (isProduction) throw new Error("SESSION_SECRET must be set to at least 32 characters in production.");
  console.warn("WARNING: Set a long random SESSION_SECRET in backend/.env before deployment.");
}

app.set("trust proxy", 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false
}));
const allowedOrigins = new Set([process.env.FRONTEND_URL || "http://localhost:5173"]);
if (!isProduction) {
  allowedOrigins.add("http://localhost:5173");
  allowedOrigins.add("http://127.0.0.1:5173");
}
app.use(cors({
  origin: (origin, cb) => cb(null, !origin || allowedOrigins.has(origin)),
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));

app.use(session({
  store: new SQLiteStore({ db: "sessions.sqlite", dir: path.resolve(here, "../data") }),
  name: "portfolio.sid",
  secret: process.env.SESSION_SECRET || "development-only-secret-change-this-value",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.SESSION_SECURE === "true",
    maxAge: 1000 * 60 * 60 * 8
  }
}));

app.use("/uploads", express.static(path.resolve(here, "../uploads"), { dotfiles: "deny" }));
app.use("/api/auth", authRoutes);
app.use("/api", publicRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "nuraddinov-portfolio-api" }));

app.use((err, _req, res, _next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ error: "Bad request" });
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

await initializeDatabase();
await seedDatabase();

app.listen(PORT, () => console.log(`Portfolio API listening on http://localhost:${PORT}`));
