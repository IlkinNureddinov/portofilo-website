import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import { loginLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post("/login", loginLimiter, async (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }
  const admin = await db.get("SELECT * FROM admins WHERE username = ?", username);
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
    return res.status(401).json({ error: "Invalid username or password" });
  }
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: "Could not create session" });
    req.session.adminId = admin.id;
    req.session.username = admin.username;
    res.json({ ok: true, username: admin.username });
  });
});

router.get("/me", (req, res) => {
  if (!req.session?.adminId) return res.status(401).json({ authenticated: false });
  res.json({ authenticated: true, username: req.session.username });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("portfolio.sid");
    res.json({ ok: true });
  });
});

export default router;
