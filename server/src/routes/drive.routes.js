import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  getDriveVideoById,
  getDriveVideos,
  getRandomDriveVideos,
  prefetchDriveVideo,
  streamDriveVideo,
} from "../controllers/drive.controller.js";

const router = Router();

const metadataLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many Google Drive metadata requests. Please wait a moment.",
  },
});

const streamLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 360,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many media stream requests. Please try again shortly.",
  },
});

router.get("/videos", metadataLimiter, getDriveVideos);
router.get("/videos/random", metadataLimiter, getRandomDriveVideos);
router.get("/videos/:fileId", metadataLimiter, getDriveVideoById);
router.get("/videos/:fileId/prefetch", streamLimiter, prefetchDriveVideo);
router.get("/videos/:fileId/stream", streamLimiter, streamDriveVideo);

export default router;
