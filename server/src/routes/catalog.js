import { Router } from "express";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Promo from "../models/Promo.js";
import { wrap, num, str, ApiError } from "../lib/http.js";
import { SHIPPING_METHODS, shippingCost } from "../lib/shipping.js";

const router = Router();

function sortSpec(sort) {
  switch (sort) {
    case "price-asc":
      return { price: 1 };
    case "price-desc":
      return { price: -1 };
    case "name":
      return { name: 1 };
    case "best":
      return { sold: -1, price: 1 };
    case "oldest":
      return { createdAt: 1 };
    default:
      return { sortOrder: 1, createdAt: -1 };
  }
}

router.get(
  "/facets",
  wrap(async (_req, res) => {
    const [categories, products] = await Promise.all([
      Category.find().sort({ order: 1 }).lean(),
      Product.find({ active: true }).select("category sizes colours price").lean(),
    ]);

    const counts = {};
    const sizes = new Set();
    const colours = new Map();
    let min = Infinity;
    let max = 0;

    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
      for (const s of p.sizes) if (s.stock > 0) sizes.add(s.label);
      for (const c of p.colours) colours.set(c.name, c.hex);
      if (p.price < min) min = p.price;
      if (p.price > max) max = p.price;
    }

    res.json({
      categories: categories.map((c) => ({ ...c, count: counts[c.slug] || 0 })),
      sizes: [...sizes],
      colours: [...colours].map(([name, hex]) => ({ name, hex })),
      price: { min: Number.isFinite(min) ? min : 0, max },
      total: products.length,
    });
  })
);

router.get(
  "/products",
  wrap(async (req, res) => {
    const page = Math.max(1, num(req.query.page, 1));
    const limit = Math.min(48, Math.max(1, num(req.query.limit, 12)));
    const filter = { active: true };

    if (req.query.category) filter.category = str(req.query.category, 40);
    if (req.query.featured === "true") filter.featured = true;
    if (req.query.sale === "true") filter.compareAt = { $ne: null };
    if (req.query.new === "true") filter.isNew = true;

    const q = str(req.query.q, 80);
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: rx }, { summary: rx }, { description: rx }, { composition: rx }];
    }

    const sizes = str(req.query.size, 200).split(",").filter(Boolean);
    if (sizes.length) filter.sizes = { $elemMatch: { label: { $in: sizes }, stock: { $gt: 0 } } };

    const colours = str(req.query.colour, 200).split(",").filter(Boolean);
    if (colours.length) filter["colours.name"] = { $in: colours };

    const min = num(req.query.min);
    const max = num(req.query.max);
    if (min !== null || max !== null) {
      filter.price = {};
      if (min !== null) filter.price.$gte = min;
      if (max !== null) filter.price.$lte = max;
    }

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort(sortSpec(str(req.query.sort, 30)))
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  })
);

router.get(
  "/products/:slug",
  wrap(async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, active: true }).lean();
    if (!product) throw new ApiError(404, "We could not find that piece.");
    const related = await Product.find({
      category: product.category,
      slug: { $ne: product.slug },
      active: true,
    })
      .sort({ sortOrder: 1 })
      .limit(3)
      .lean();
    res.json({ product, related });
  })
);

router.get(
  "/categories",
  wrap(async (_req, res) => {
    const items = await Category.find().sort({ order: 1 }).lean();
    res.json({ items });
  })
);

router.get("/shipping", (req, res) => {
  const subtotal = num(req.query.subtotal, 0) || 0;
  res.json({
    methods: SHIPPING_METHODS.map((m) => ({ ...m, cost: shippingCost(m.id, subtotal) })),
  });
});

router.post(
  "/promo",
  wrap(async (req, res) => {
    const code = str(req.body.code, 30).toUpperCase();
    const subtotal = num(req.body.subtotal, 0) || 0;
    if (!code) throw new ApiError(400, "Enter a code.");

    const promo = await Promo.findOne({ code, active: true });
    if (!promo) throw new ApiError(404, "That code is not valid.");
    if (subtotal < promo.minSubtotal) {
      throw new ApiError(400, `Spend EGP ${promo.minSubtotal.toLocaleString()} to use ${code}.`);
    }

    const discount = promo.kind === "percent" ? Math.round((subtotal * promo.value) / 100) : 0;
    res.json({
      code: promo.code,
      kind: promo.kind,
      value: promo.value,
      discount,
      note: promo.note,
    });
  })
);

export default router;
