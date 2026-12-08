import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.routes.js";
import blogRoutes from "./routes/blog.routes.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (curl, mobile apps, server-to-server)
        if (!origin) {
          callback(null, true);
          return;
        }
        if (
          env.corsOrigins.includes("*") ||
          env.corsOrigins.includes(origin)
        ) {
          callback(null, true);
          return;
        }
        callback(new Error(`CORS policy blocked origin: ${origin}`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/", (_req, res) => {
    res.status(200).json({
      name: "Inkwell Blog API",
      status: "ok",
      endpoints: {
        health: "/api/health",
        auth: "/api/auth",
        blogs: "/api/blogs",
      },
    });
  });

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/blogs", blogRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: "API route not found" });
  });

  app.use(errorHandler);

  return app;
}

