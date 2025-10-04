import { Router } from "express";
import { TopicController } from "../controllers/TopicController";
import {
  authenticate,
  authorizeCreate,
  authorizeUpdate,
  authorizeDelete,
} from "../middleware/auth";
import { validateRequest, schemas } from "../middleware/validator";

const router = Router();
const topicController = new TopicController();

// Public routes (with authentication)
router.get("/", authenticate, topicController.getAllTopics);
router.get("/path", authenticate, topicController.findShortestPath);
router.get("/:id", authenticate, topicController.getTopicById);
router.get("/:id/versions", authenticate, topicController.getTopicVersions);
router.get("/:id/tree", authenticate, topicController.getTopicTree);

// Protected routes
router.post(
  "/",
  authenticate,
  authorizeCreate,
  validateRequest(schemas.createTopic),
  topicController.createTopic,
);

router.put(
  "/:id",
  authenticate,
  authorizeUpdate,
  validateRequest(schemas.updateTopic),
  topicController.updateTopic,
);

router.delete(
  "/:id",
  authenticate,
  authorizeDelete,
  topicController.deleteTopic,
);

export default router;
