import { Router } from "express";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Promo from "../models/Promo.js";
import User from "../models/User.js";
import { wrap, ApiError, num, str } from "../lib/http.js";
import { requireUser } from "../lib/session.js";
import { shippingCost } from "../lib/shipping.js";

const router = Router();

function orderNumber() {
  const now = new Date();
  const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const tail = String(Math.floor(Math.random() * 9000) + 1000);
  return `AM-${stamp}-${tail}`;
}

router.post(
  "/",
  wrap(async (req, res) => {
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    if (!rawItems.length) throw new ApiError(400, "Your bag is empty.");

    const email = str(req.body.email, 160).toLowerCase();
    const address = req.body.address || {};
    for (const field of ["name", "phone", "line1", "city", "governorate"]) {
      if (!str(address[field], 160)) throw new ApiError(400, "Fill in the delivery address.");
    }

    let user = null;
    if (req.session?.uid) {
      user = await User.findById(req.session.uid);
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new ApiError(400, "Enter a valid email for the order confirmation.");
    }

    const slugs = [...new Set(rawItems.map((i) => str(i.slug, 120)))];
    const products = await Product.find({ slug: { $in: slugs }, active: true });
    const bySlug = new Map(products.map((p) => [p.slug, p]));

    const items = [];
    let subtotal = 0;

    for (const raw of rawItems) {
      const product = bySlug.get(str(raw.slug, 120));
      if (!product) throw new ApiError(409, "One of the pieces in your bag is no longer available.");
      const size = str(raw.size, 20);
      const qty = Math.max(1, Math.min(10, num(raw.qty, 1)));
      const variant = product.sizes.find((s) => s.label === size);
      if (!variant) throw new ApiError(409, `${product.name} is not available in size ${size}.`);
      if (variant.stock < qty) {
        throw new ApiError(409, `Only ${variant.stock} left of ${product.name} in size ${size}.`);
      }
      const colour = str(raw.colour, 40) || product.colours[0]?.name || "";
      subtotal += product.price * qty;
      items.push({
        product: product._id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] || "",
        colour,
        size,
        price: product.price,
        qty,
      });
    }

    let discount = 0;
    let promoCode = "";
    let freeShipping = false;
    const code = str(req.body.promoCode, 30).toUpperCase();
    if (code) {
      const promo = await Promo.findOne({ code, active: true });
      if (promo && subtotal >= promo.minSubtotal) {
        promoCode = promo.code;
        if (promo.kind === "percent") discount = Math.round((subtotal * promo.value) / 100);
        if (promo.kind === "shipping") freeShipping = true;
      }
    }

    const method = str(req.body.shippingMethod, 30) || "standard";
    const shipping = freeShipping ? 0 : shippingCost(method, subtotal);
    const total = Math.max(0, subtotal - discount) + shipping;

    const order = await Order.create({
      number: orderNumber(),
      user: user?._id || null,
      email: user?.email || email,
      items,
      subtotal,
      shipping,
      discount,
      total,
      promoCode,
      shippingMethod: method,
      paymentMethod: str(req.body.paymentMethod, 30) || "cod",
      address: {
        name: str(address.name, 120),
        phone: str(address.phone, 40),
        line1: str(address.line1, 200),
        line2: str(address.line2, 200),
        city: str(address.city, 80),
        governorate: str(address.governorate, 80),
        postcode: str(address.postcode, 20),
      },
      status: "placed",
      timeline: [{ status: "placed", note: "Order received", at: new Date() }],
    });

    for (const item of items) {
      await Product.updateOne(
        { _id: item.product, "sizes.label": item.size },
        { $inc: { "sizes.$.stock": -item.qty, sold: item.qty } }
      );
    }

    res.status(201).json({ order });
  })
);

router.get(
  "/",
  requireUser,
  wrap(async (req, res) => {
    const orders = await Order.find({ user: req.session.uid }).sort({ createdAt: -1 }).lean();
    res.json({ orders });
  })
);

router.get(
  "/:number",
  wrap(async (req, res) => {
    const order = await Order.findOne({ number: str(req.params.number, 40) }).lean();
    if (!order) throw new ApiError(404, "No order with that number.");
    const owner = req.session?.uid && String(order.user) === String(req.session.uid);
    const emailMatch =
      str(req.query.email, 160).toLowerCase() && str(req.query.email, 160).toLowerCase() === order.email;
    if (!owner && !emailMatch) throw new ApiError(403, "That order is not on this account.");
    res.json({ order });
  })
);

router.post(
  "/:number/cancel",
  requireUser,
  wrap(async (req, res) => {
    const order = await Order.findOne({ number: str(req.params.number, 40), user: req.session.uid });
    if (!order) throw new ApiError(404, "No order with that number.");
    if (order.status !== "placed") throw new ApiError(409, "This order has already been packed.");
    order.status = "cancelled";
    order.timeline.push({ status: "cancelled", note: "Cancelled by customer", at: new Date() });
    await order.save();
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product, "sizes.label": item.size },
        { $inc: { "sizes.$.stock": item.qty, sold: -item.qty } }
      );
    }
    res.json({ order });
  })
);

export default router;
