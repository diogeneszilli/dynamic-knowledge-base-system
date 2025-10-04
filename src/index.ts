import { createApp } from "./app";
import { config } from "./config";
import { Database } from "./utils/Database";
import { Logger } from "./utils/Logger";

/**
 * Application entry point
 */
const startServer = async (): Promise<void> => {
  const logger = Logger.getInstance();

  try {
    // Initialize database
    const database = Database.getInstance(config.databasePath);
    await database.load();
    logger.info("Database loaded successfully");

    // Create and start Express app
    const app = createApp();
    app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`);
      logger.info(`Environment: ${config.nodeEnv}`);
      logger.info(`API Health Check: http://localhost:${config.port}/health`);
    });
  } catch (error) {
    logger.error("Failed to start server", error);
    process.exit(1);
  }
};

startServer();
