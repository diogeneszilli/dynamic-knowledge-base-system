import express, { Application } from "express";
import topicRoutes from "./routes/topicRoutes";
import resourceRoutes from "./routes/resourceRoutes";
import userRoutes from "./routes/userRoutes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { Logger } from "./utils/Logger";

/**
 * Express application setup
 */
export const createApp = (): Application => {
  const app = express();
  const logger = Logger.getInstance();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Request logging
  app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`);
    next();
  });

  // Health check
  app.get("/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
  });

  // API Routes
  app.use("/api/topics", topicRoutes);
  app.use("/api/resources", resourceRoutes);
  app.use("/api/users", userRoutes);

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
