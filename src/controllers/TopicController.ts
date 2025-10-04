import { Response, NextFunction } from "express";
import { TopicService } from "../services/TopicService";
import { PathFindingService } from "../services/PathFindingService";
import { Database } from "../utils/Database";
import { AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";

export class TopicController {
  private topicService: TopicService;
  private pathFindingService: PathFindingService;

  constructor() {
    const database = Database.getInstance();
    this.topicService = new TopicService(database);
    this.pathFindingService = new PathFindingService();
  }

  createTopic = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { name, content, parentId } = req.body;
      const topic = await this.topicService.createTopic(
        name,
        content,
        parentId,
      );
      res.status(201).json(topic.toJSONFlat());
    } catch (error) {
      next(error);
    }
  };

  getTopicById = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const version = req.query.version
        ? parseInt(req.query.version as string)
        : undefined;

      const topic = await this.topicService.getTopicById(id, version);

      if (!topic) {
        throw new AppError("Topic not found", 404);
      }

      res.json(topic.toJSONFlat());
    } catch (error) {
      next(error);
    }
  };

  getTopicVersions = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const versions = await this.topicService.getTopicVersions(id);

      if (versions.length === 0) {
        throw new AppError("Topic not found", 404);
      }

      res.json(versions.map((v) => v.toJSONFlat()));
    } catch (error) {
      next(error);
    }
  };

  getAllTopics = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const topics = await this.topicService.getAllTopics();
      res.json(topics.map((t) => t.toJSONFlat()));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Gets topic tree (recursive hierarchy)
   */
  getTopicTree = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const tree = await this.topicService.getTopicTree(id);
      res.json(tree);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Updates a topic (creates new version)
   */
  updateTopic = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, content } = req.body;

      const newVersion = await this.topicService.updateTopic(id, name, content);
      res.json(newVersion.toJSONFlat());
    } catch (error) {
      next(error);
    }
  };

  deleteTopic = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      await this.topicService.deleteTopic(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  /**
   * Finds shortest path between two topics
   */
  findShortestPath = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { startId, endId } = req.query;

      if (!startId || !endId) {
        throw new AppError(
          "startId and endId query parameters are required",
          400,
        );
      }

      const allTopics = await this.topicService.getAllTopics();
      const path = this.pathFindingService.findShortestPath(
        startId as string,
        endId as string,
        allTopics,
      );

      if (!path) {
        res.json({
          found: false,
          message: "No path exists between the specified topics",
        });
        return;
      }

      // Get topic details for each ID in the path
      const pathDetails = await Promise.all(
        path.map((id) => this.topicService.getTopicById(id)),
      );

      res.json({
        found: true,
        path: path,
        distance: path.length - 1,
        topics: pathDetails.map((t) => t?.toJSONFlat()),
      });
    } catch (error) {
      next(error);
    }
  };
}
