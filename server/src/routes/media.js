import { Router } from "express";
import Media from "../models/Media.js";
import { wrap, ApiError } from "../lib/http.js";

const router = Router();

router.get(
  "/:id",
  wrap(async (req, res) => {
    const media = await Media.findById(req.params.id).lean();
    if (!media) throw new ApiError(404, "Image not found.");
    res.set("Content-Type", media.mime);
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    res.send(Buffer.from(media.data.buffer ? media.data.buffer : media.data));
  })
);

export default router;
