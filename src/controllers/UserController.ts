import { Response, NextFunction } from "express";
import { UserService } from "../services/UserService";
import { UserRole } from "../models/User";
import { Database } from "../utils/Database";
import { AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

export class UserController {
  private userService: UserService;

  constructor() {
    const database = Database.getInstance();
    this.userService = new UserService(database);
  }

  /**
   * Login user and generate authentication token
   */
  login = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { email } = req.body;

      if (!email) {
        throw new AppError("Email is required", 400);
      }

      const user = await this.userService.getUserByEmail(email);

      if (!user) {
        throw new AppError("User not found", 404);
      }

      const token = this.userService.generateToken(user);

      res.json({
        message: "Login successful",
        token,
        user: user.toJSON(),
      });
    } catch (error) {
      next(error);
    }
  };

  createUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { name, email, role } = req.body;
      const user = await this.userService.createUser(
        name,
        email,
        role as UserRole,
      );
      res.status(201).json(user.toJSON());
    } catch (error) {
      next(error);
    }
  };

  getUserById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const user = await this.userService.getUserById(id);

      if (!user) {
        throw new AppError("User not found", 404);
      }

      res.json(user.toJSON());
    } catch (error) {
      next(error);
    }
  };

  getAllUsers = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const users = await this.userService.getAllUsers();
      res.json(users.map((u) => u.toJSON()));
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, role } = req.body;

      const user = await this.userService.updateUser(
        id,
        name,
        role as UserRole,
      );
      res.json(user.toJSON());
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      await this.userService.deleteUser(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
