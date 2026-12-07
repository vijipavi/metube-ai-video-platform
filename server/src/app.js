import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import driveRoutes from "./routes/drive.routes.js";
import { notFoundHandler, errorHandler } from "./middlewares/error.middleware.js";

const app = express();

// Allow requests from the React frontend and enable HTTP-only cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Parse incoming JSON payloads, URL-encoded bodies, and HTTP-only cookies
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/v1/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/drive", driveRoutes);

// Error handling middlewares
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
