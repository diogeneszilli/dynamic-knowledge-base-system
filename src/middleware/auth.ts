import { Request, Response, NextFunction } from "express";
import { UserService } from "../services/UserService";
import { Database } from "../utils/Database";
import { Token } from "../utils/Token";
import { PermissionContext } from "../patterns/Strategy";

/**
 * Extended Request interface with user
 */
export interface AuthRequest extends Request {
  user?: any;
  permissions?: PermissionContext;
}

/**
 * Authentication middleware
 * Validates encrypted token from Authorization header
 */
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers["authorization"] as string;

    if (!authHeader) {
      res.status(401).json({ error: "Authorization header is required" });
      return;
    }

    // Extract token from Authorization header
    const token = Token.getInstance();
    const extractedToken = token.extractTokenFromHeader(authHeader);

    if (!extractedToken) {
      res.status(401).json({ error: "Invalid authorization format" });
      return;
    }

    // Verify and decrypt token
    const payload = token.verifyToken(extractedToken);

    if (!payload) {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }

    // Get user from database to ensure it still exists
    const database = Database.getInstance();
    const userService = new UserService(database);
    const user = await userService.getUserById(payload.userId);

    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    req.user = user;
    req.permissions = new PermissionContext(user);
    next();
  } catch (error) {
    res.status(500).json({ error: "Authentication failed" });
  }
};

/**
 * Authorization middleware - checks if user can create
 */
export const authorizeCreate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.user || !req.permissions) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  if (!req.permissions.canCreate(req.user)) {
    res.status(403).json({ error: "Insufficient permissions to create" });
    return;
  }

  next();
};

/**
 * Authorization middleware - checks if user can update
 */
export const authorizeUpdate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.user || !req.permissions) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  if (!req.permissions.canUpdate(req.user)) {
    res.status(403).json({ error: "Insufficient permissions to update" });
    return;
  }

  next();
};

/**
 * Authorization middleware - checks if user can delete
 */
export const authorizeDelete = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.user || !req.permissions) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  if (!req.permissions.canDelete(req.user)) {
    res.status(403).json({ error: "Insufficient permissions to delete" });
    return;
  }

  next();
};
