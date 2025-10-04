import { Router } from "express";
import { ResourceController } from "../controllers/ResourceController";
import {
  authenticate,
  authorizeCreate,
  authorizeUpdate,
  authorizeDelete,
} from "../middleware/auth";
import { validateRequest, schemas } from "../middleware/validator";

const router = Router();
const resourceController = new ResourceController();

// Public routes (with authentication)
router.get("/", authenticate, resourceController.getAllResources);
router.get("/:id", authenticate, resourceController.getResourceById);
router.get("/topic/:topicId", authenticate, resourceController.getResourcesByTopic);

// Protected routes
router.post(
  "/",
  authenticate,
  authorizeCreate,
  validateRequest(schemas.createResource),
  resourceController.createResource,
);

router.put(
  "/:id",
  authenticate,
  authorizeUpdate,
  validateRequest(schemas.updateResource),
  resourceController.updateResource,
);

router.delete(
  "/:id",
  authenticate,
  authorizeDelete,
  resourceController.deleteResource,
);

export default router;
