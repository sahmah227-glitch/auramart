import crypto from "crypto";

const COOKIE = "am_session";
const MAX_AGE = 1000 * 60 * 60 * 24 * 30;

function secret() {
  return process.env.SESSION_SECRET || "dev-session-secret-change-me";
}

function sign(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createToken(data) {
  const body = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + MAX_AGE })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readToken(token) {
  if (!token || !token.includes(".")) return null;
  const [body, mac] = token.split(".");
  const expected = sign(body);
  const a = Buffer.from(mac || "");
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export function setSession(res, user) {
  res.cookie(COOKIE, createToken({ uid: String(user._id), role: user.role }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: "/" });
}

export function sessionUser(req) {
  return readToken(req.cookies?.[COOKIE]);
}

export function attachUser(req, _res, next) {
  req.session = sessionUser(req);
  next();
}

export function requireUser(req, res, next) {
  if (!req.session?.uid) return res.status(401).json({ error: "Sign in to continue." });
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.session?.uid || req.session.role !== "admin") {
    return res.status(403).json({ error: "Admins only." });
  }
  next();
}
