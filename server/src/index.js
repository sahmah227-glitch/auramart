import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDb } from "./lib/db.js";
import { attachUser } from "./lib/session.js";
import authRoutes from "./routes/auth.js";
import catalogRoutes from "./routes/catalog.js";
import orderRoutes from "./routes/orders.js";
import accountRoutes from "./routes/account.js";
import adminRoutes from "./routes/admin.js";
import mediaRoutes from "./routes/media.js";

const app = express();

const allowed = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowed.includes(origin) || /\.vercel\.app$/.test(new URL(origin).hostname)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(attachUser);

app.get("/api/health", async (_req, res) => {
  try {
    await connectDb();
    res.json({ ok: true, service: "auramart-api" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.use(async (req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api", catalogRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found." }));

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: err.message || "Something went wrong.", ...(err.extra || {}) });
});

const port = process.env.PORT || 4000;
if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`auramart api on :${port}`));
}

export default app;
