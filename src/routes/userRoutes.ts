import { Router } from "express";
import { UserController } from "../controllers/UserController";
import { authenticate, authorizeDelete } from "../middleware/auth";
import { validateRequest, schemas } from "../middleware/validator";

const router = Router();
const userController = new UserController();

// Public routes (no authentication required)
router.post("/", validateRequest(schemas.createUser), userController.createUser);
router.post("/login", userController.login);

// Protected routes (require authentication)
router.get("/", authenticate, userController.getAllUsers);
router.get("/:id", authenticate, userController.getUserById);

router.put("/:id", authenticate, validateRequest(schemas.updateUser), userController.updateUser);

router.delete("/:id", authenticate, authorizeDelete, userController.deleteUser);

export default router;
