import { Router } from "express";
import User from "../models/User.js";
import { wrap, ApiError, str } from "../lib/http.js";
import { requireUser } from "../lib/session.js";

const router = Router();

router.use(requireUser);

router.get(
  "/addresses",
  wrap(async (req, res) => {
    const user = await User.findById(req.session.uid).lean();
    if (!user) throw new ApiError(401, "Sign in to continue.");
    res.json({ addresses: user.addresses });
  })
);

router.post(
  "/addresses",
  wrap(async (req, res) => {
    const user = await User.findById(req.session.uid);
    if (!user) throw new ApiError(401, "Sign in to continue.");
    const b = req.body || {};
    for (const field of ["name", "phone", "line1", "city", "governorate"]) {
      if (!str(b[field], 160)) throw new ApiError(400, "Fill in every required field.");
    }
    const makeDefault = Boolean(b.isDefault) || user.addresses.length === 0;
    if (makeDefault) user.addresses.forEach((a) => (a.isDefault = false));
    user.addresses.push({
      label: str(b.label, 40) || "Home",
      name: str(b.name, 120),
      phone: str(b.phone, 40),
      line1: str(b.line1, 200),
      line2: str(b.line2, 200),
      city: str(b.city, 80),
      governorate: str(b.governorate, 80),
      postcode: str(b.postcode, 20),
      isDefault: makeDefault,
    });
    await user.save();
    res.status(201).json({ addresses: user.addresses });
  })
);

router.patch(
  "/addresses/:id",
  wrap(async (req, res) => {
    const user = await User.findById(req.session.uid);
    if (!user) throw new ApiError(401, "Sign in to continue.");
    const address = user.addresses.id(req.params.id);
    if (!address) throw new ApiError(404, "Address not found.");
    const b = req.body || {};
    for (const key of ["label", "name", "phone", "line1", "line2", "city", "governorate", "postcode"]) {
      if (b[key] !== undefined) address[key] = str(b[key], 200);
    }
    if (b.isDefault) {
      user.addresses.forEach((a) => (a.isDefault = false));
      address.isDefault = true;
    }
    await user.save();
    res.json({ addresses: user.addresses });
  })
);

router.delete(
  "/addresses/:id",
  wrap(async (req, res) => {
    const user = await User.findById(req.session.uid);
    if (!user) throw new ApiError(401, "Sign in to continue.");
    const address = user.addresses.id(req.params.id);
    if (!address) throw new ApiError(404, "Address not found.");
    const wasDefault = address.isDefault;
    address.deleteOne();
    if (wasDefault && user.addresses[0]) user.addresses[0].isDefault = true;
    await user.save();
    res.json({ addresses: user.addresses });
  })
);

export default router;
