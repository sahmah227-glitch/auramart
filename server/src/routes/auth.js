import crypto from "crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Order from "../models/Order.js";
import { wrap, ApiError, str } from "../lib/http.js";
import { setSession, clearSession, requireUser } from "../lib/session.js";

const router = Router();

function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    addresses: user.addresses,
    createdAt: user.createdAt,
  };
}

router.post(
  "/register",
  wrap(async (req, res) => {
    const name = str(req.body.name, 80);
    const email = str(req.body.email, 160).toLowerCase();
    const password = String(req.body.password || "");

    if (name.length < 2) throw new ApiError(400, "Enter your name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new ApiError(400, "Enter a valid email address.");
    if (password.length < 8) throw new ApiError(400, "Use at least 8 characters for your password.");

    const existing = await User.findOne({ email });
    if (existing) throw new ApiError(409, "An account with this email already exists.");

    const user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: "customer",
    });

    setSession(res, user);
    res.status(201).json({ user: publicUser(user) });
  })
);

router.post(
  "/login",
  wrap(async (req, res) => {
    const email = str(req.body.email, 160).toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email });
    if (!user) throw new ApiError(401, "Email or password is incorrect.");
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new ApiError(401, "Email or password is incorrect.");
    setSession(res, user);
    res.json({ user: publicUser(user) });
  })
);

router.post("/logout", (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

router.get(
  "/me",
  wrap(async (req, res) => {
    if (!req.session?.uid) return res.json({ user: null });
    const user = await User.findById(req.session.uid);
    if (!user) return res.json({ user: null });
    const orders = await Order.countDocuments({ user: user._id });
    res.json({ user: { ...publicUser(user), orderCount: orders } });
  })
);

router.patch(
  "/me",
  requireUser,
  wrap(async (req, res) => {
    const user = await User.findById(req.session.uid);
    if (!user) throw new ApiError(401, "Sign in to continue.");
    if (req.body.name !== undefined) {
      const name = str(req.body.name, 80);
      if (name.length < 2) throw new ApiError(400, "Enter your name.");
      user.name = name;
    }
    if (req.body.phone !== undefined) user.phone = str(req.body.phone, 30);
    await user.save();
    res.json({ user: publicUser(user) });
  })
);

router.post(
  "/password",
  requireUser,
  wrap(async (req, res) => {
    const user = await User.findById(req.session.uid);
    if (!user) throw new ApiError(401, "Sign in to continue.");
    const current = String(req.body.current || "");
    const next = String(req.body.next || "");
    if (!(await bcrypt.compare(current, user.passwordHash))) {
      throw new ApiError(400, "Current password is incorrect.");
    }
    if (next.length < 8) throw new ApiError(400, "Use at least 8 characters for your new password.");
    user.passwordHash = await bcrypt.hash(next, 10);
    await user.save();
    res.json({ ok: true });
  })
);

router.post(
  "/forgot",
  wrap(async (req, res) => {
    const email = str(req.body.email, 160).toLowerCase();
    const user = await User.findOne({ email });
    if (!user) return res.json({ ok: true });

    const token = crypto.randomBytes(32).toString("hex");
    user.resetToken = crypto.createHash("sha256").update(token).digest("hex");
    user.resetExpires = new Date(Date.now() + 1000 * 60 * 60);
    await user.save();

    const origin = process.env.CLIENT_ORIGIN || "http://localhost:3000";
    const resetUrl = `${origin}/reset?token=${token}`;
    const body = { ok: true };
    if (process.env.DEMO_MAIL !== "false") body.resetUrl = resetUrl;
    res.json(body);
  })
);

router.post(
  "/reset",
  wrap(async (req, res) => {
    const token = String(req.body.token || "");
    const password = String(req.body.password || "");
    if (password.length < 8) throw new ApiError(400, "Use at least 8 characters for your password.");
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({ resetToken: hash, resetExpires: { $gt: new Date() } });
    if (!user) throw new ApiError(400, "This reset link has expired. Request a new one.");
    user.passwordHash = await bcrypt.hash(password, 10);
    user.resetToken = null;
    user.resetExpires = null;
    await user.save();
    setSession(res, user);
    res.json({ user: publicUser(user) });
  })
);

export default router;
