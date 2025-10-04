import { Response, NextFunction } from "express";
import { ResourceService } from "../services/ResourceService";
import { ResourceType } from "../models/Resource";
import { Database } from "../utils/Database";
import { AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

export class ResourceController {
  private resourceService: ResourceService;

  constructor() {
    const database = Database.getInstance();
    this.resourceService = new ResourceService(database);
  }

  createResource = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { topicId, url, description, type } = req.body;
      const resource = await this.resourceService.createResource(
        topicId,
        url,
        description,
        type as ResourceType,
      );
      res.status(201).json(resource.toJSON());
    } catch (error) {
      next(error);
    }
  };

  getResourceById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const resource = await this.resourceService.getResourceById(id);

      if (!resource) {
        throw new AppError("Resource not found", 404);
      }

      res.json(resource.toJSON());
    } catch (error) {
      next(error);
    }
  };

  getResourcesByTopic = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { topicId } = req.params;
      const resources =
        await this.resourceService.getResourcesByTopicId(topicId);
      res.json(resources.map((r) => r.toJSON()));
    } catch (error) {
      next(error);
    }
  };

  getAllResources = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const resources = await this.resourceService.getAllResources();
      res.json(resources.map((r) => r.toJSON()));
    } catch (error) {
      next(error);
    }
  };

  updateResource = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { url, description, type } = req.body;

      const resource = await this.resourceService.updateResource(
        id,
        url,
        description,
        type as ResourceType,
      );
      res.json(resource.toJSON());
    } catch (error) {
      next(error);
    }
  };

  deleteResource = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      await this.resourceService.deleteResource(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
