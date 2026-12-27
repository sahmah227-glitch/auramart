import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDb } from "../lib/db.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Promo from "../models/Promo.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import { categories, products, promos } from "./data.js";

async function main() {
  await connectDb();
  console.log("connected");

  await Promise.all([
    Product.deleteMany({}),
    Category.deleteMany({}),
    Promo.deleteMany({}),
  ]);

  await Category.insertMany(categories);
  await Product.insertMany(products.map((p) => ({ ...p, active: true })));
  await Promo.insertMany(promos);

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@auramart.store").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "AuraStudio2026";
  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    await User.create({
      name: "Sahar Mohamed",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "admin",
    });
  } else if (existing.role !== "admin") {
    existing.role = "admin";
    await existing.save();
  }

  const demoEmail = "layla@example.com";
  if (!(await User.findOne({ email: demoEmail }))) {
    const demo = await User.create({
      name: "Layla Hassan",
      email: demoEmail,
      passwordHash: await bcrypt.hash("demo12345", 10),
      phone: "+20 100 555 0182",
      addresses: [
        {
          label: "Home",
          name: "Layla Hassan",
          phone: "+20 100 555 0182",
          line1: "14 Bahgat Ali St, Zamalek",
          city: "Cairo",
          governorate: "Cairo",
          postcode: "11211",
          isDefault: true,
        },
      ],
    });

    const list = await Product.find().limit(4);
    const items = list.slice(0, 2).map((p) => ({
      product: p._id,
      slug: p.slug,
      name: p.name,
      image: p.images[0],
      colour: p.colours[0]?.name || "",
      size: p.sizes[1]?.label || p.sizes[0].label,
      price: p.price,
      qty: 1,
    }));
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = subtotal >= 2000 ? 0 : 60;
    await Order.create({
      number: "AM-2612-1042",
      user: demo._id,
      email: demo.email,
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
      address: {
        name: "Layla Hassan",
        phone: "+20 100 555 0182",
        line1: "14 Bahgat Ali St, Zamalek",
        city: "Cairo",
        governorate: "Cairo",
        postcode: "11211",
      },
      status: "shipped",
      timeline: [
        { status: "placed", note: "Order received", at: new Date(Date.now() - 86400000 * 3) },
        { status: "packed", note: "Packed at the studio", at: new Date(Date.now() - 86400000 * 2) },
        { status: "shipped", note: "Handed to the courier", at: new Date(Date.now() - 86400000) },
      ],
    });
  }

  const count = await Product.countDocuments();
  console.log(`seeded: ${count} products, ${await Category.countDocuments()} categories`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
