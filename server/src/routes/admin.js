import { Router } from "express";
import multer from "multer";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Order from "../models/Order.js";
import Media from "../models/Media.js";
import { wrap, ApiError, num, str, slugify } from "../lib/http.js";
import { requireAdmin } from "../lib/session.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 6 * 1024 * 1024 } });

router.use(requireAdmin);

router.get(
  "/stats",
  wrap(async (_req, res) => {
    const [orders, products, statusAgg, recent, topItems] = await Promise.all([
      Order.find().select("total status createdAt items").lean(),
      Product.find({ active: true }).select("sizes price name").lean(),
      Order.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
      Order.find().sort({ createdAt: -1 }).limit(6).lean(),
      Product.find({ active: true }).sort({ sold: -1 }).limit(5).select("name sold price images slug").lean(),
    ]);

    const revenue = orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0);
    const units = orders.reduce((sum, o) => sum + o.items.reduce((n, i) => n + i.qty, 0), 0);
    const lowStock = [];
    for (const p of products) {
      for (const s of p.sizes) if (s.stock <= 2) lowStock.push({ name: p.name, size: s.label, stock: s.stock });
    }

    res.json({
      revenue,
      orderCount: orders.length,
      units,
      averageOrder: orders.length ? Math.round(revenue / orders.length) : 0,
      byStatus: statusAgg.reduce((acc, row) => ({ ...acc, [row._id]: row.n }), {}),
      lowStock: lowStock.slice(0, 8),
      recent,
      top: topItems,
    });
  })
);

router.get(
  "/products",
  wrap(async (req, res) => {
    const filter = {};
    if (req.query.category) filter.category = str(req.query.category, 40);
    const q = str(req.query.q, 80);
    if (q) filter.name = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const items = await Product.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean();
    res.json({ items });
  })
);

function normaliseProduct(body) {
  const sizes = Array.isArray(body.sizes)
    ? body.sizes.map((s) => ({ label: str(s.label, 20), stock: Math.max(0, num(s.stock, 0) || 0) }))
    : [];
  const colours = Array.isArray(body.colours)
    ? body.colours.map((c) => ({ name: str(c.name, 40), hex: str(c.hex, 10) || "#1b1b1b" }))
    : [];
  const images = Array.isArray(body.images) ? body.images.map((i) => str(i, 400)).filter(Boolean) : [];
  return {
    name: str(body.name, 120),
    category: str(body.category, 40),
    price: Math.max(0, num(body.price, 0) || 0),
    compareAt: body.compareAt ? num(body.compareAt, null) : null,
    summary: str(body.summary, 300),
    description: str(body.description, 2000),
    composition: str(body.composition, 300),
    care: str(body.care, 300),
    fit: str(body.fit, 300),
    origin: str(body.origin, 120) || "Made in Egypt",
    colours,
    sizes,
    images,
    featured: Boolean(body.featured),
    isNew: Boolean(body.isNew),
    active: body.active === undefined ? true : Boolean(body.active),
  };
}

router.post(
  "/products",
  wrap(async (req, res) => {
    const data = normaliseProduct(req.body);
    if (!data.name) throw new ApiError(400, "Give the piece a name.");
    if (!data.category) throw new ApiError(400, "Pick a category.");
    if (!data.price) throw new ApiError(400, "Set a price.");
    let slug = slugify(data.name);
    if (await Product.exists({ slug })) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const product = await Product.create({ ...data, slug });
    res.status(201).json({ product });
  })
);

router.patch(
  "/products/:id",
  wrap(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) throw new ApiError(404, "Product not found.");
    Object.assign(product, normaliseProduct({ ...product.toObject(), ...req.body }));
    if (req.body.slug) product.slug = slugify(str(req.body.slug, 120));
    await product.save();
    res.json({ product });
  })
);

router.delete(
  "/products/:id",
  wrap(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new ApiError(404, "Product not found.");
    res.json({ ok: true });
  })
);

router.get(
  "/orders",
  wrap(async (req, res) => {
    const filter = {};
    if (req.query.status) filter.status = str(req.query.status, 20);
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    res.json({ orders });
  })
);

router.patch(
  "/orders/:id",
  wrap(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, "Order not found.");
    const status = str(req.body.status, 20);
    const allowed = ["placed", "packed", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) throw new ApiError(400, "Unknown status.");
    if (order.status !== status) {
      order.status = status;
      order.timeline.push({ status, note: str(req.body.note, 200), at: new Date() });
      await order.save();
    }
    res.json({ order });
  })
);

router.get(
  "/categories",
  wrap(async (_req, res) => {
    const items = await Category.find().sort({ order: 1 }).lean();
    res.json({ items });
  })
);

router.post(
  "/categories",
  wrap(async (req, res) => {
    const name = str(req.body.name, 60);
    if (!name) throw new ApiError(400, "Name the category.");
    const slug = slugify(str(req.body.slug, 60) || name);
    const category = await Category.create({
      name,
      slug,
      blurb: str(req.body.blurb, 200),
      order: num(req.body.order, 0) || 0,
    });
    res.status(201).json({ category });
  })
);

router.post(
  "/media",
  upload.single("file"),
  wrap(async (req, res) => {
    if (!req.file) throw new ApiError(400, "Choose an image to upload.");
    if (!/^image\/(jpeg|png|webp|avif)$/.test(req.file.mimetype)) {
      throw new ApiError(400, "Use a JPG, PNG, WebP or AVIF image.");
    }
    const media = await Media.create({
      filename: str(req.file.originalname, 120) || "upload",
      mime: req.file.mimetype,
      size: req.file.size,
      data: req.file.buffer,
    });
    res.status(201).json({ url: `/api/media/${media._id}`, id: String(media._id) });
  })
);

export default router;
