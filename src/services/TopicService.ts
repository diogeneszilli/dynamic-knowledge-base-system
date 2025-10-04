import { Topic } from "../models/Topic";
import { TopicFactory } from "../patterns/Factory";
import { Database } from "../utils/Database";
import { Logger } from "../utils/Logger";
import { TopicHierarchyBuilder } from "../patterns/Composite";

/**
 * Service for managing topics with version control
 * Implements business logic following Single Responsibility Principle
 */
export class TopicService {
  private database: Database;
  private topicFactory: TopicFactory;
  private logger: Logger;

  constructor(database: Database) {
    this.database = database;
    this.topicFactory = new TopicFactory();
    this.logger = Logger.getInstance();
  }

  /**
   * Creates a new topic
   */
  async createTopic(
    name: string,
    content: string,
    parentId: string | null = null,
  ): Promise<Topic> {
    try {
      // Validate parent exists if provided
      if (parentId) {
        const parent = await this.getTopicById(parentId);
        if (!parent) {
          throw new Error(`Parent topic with ID ${parentId} not found`);
        }
      }

      const topic = this.topicFactory.create(name, content, parentId);

      const topics = this.loadTopics();
      topics.push(topic);
      this.saveTopics(topics);

      this.logger.info(`Topic created: ${topic.id}`);
      return topic;
    } catch (error) {
      this.logger.error("Error creating topic", error);
      throw error;
    }
  }

  /**
   * Gets a topic by ID (latest version by default)
   */
  async getTopicById(topicId: string, version?: number): Promise<Topic | null> {
    try {
      const topics = this.loadTopics();

      if (version) {
        // Get specific version
        const topic = topics.find(
          (t) => t.originalId === topicId && t.version === version,
        );
        return topic || null;
      } else {
        // Get latest version
        const topicVersions = topics.filter((t) => t.originalId === topicId);
        if (topicVersions.length === 0) return null;

        topicVersions.sort((a, b) => b.version - a.version);
        return topicVersions[0];
      }
    } catch (error) {
      this.logger.error("Error getting topic", error);
      throw error;
    }
  }

  /**
   * Gets all versions of a topic
   */
  async getTopicVersions(originalId: string): Promise<Topic[]> {
    try {
      const topics = this.loadTopics();
      const versions = topics.filter((t) => t.originalId === originalId);
      versions.sort((a, b) => a.version - b.version);
      return versions;
    } catch (error) {
      this.logger.error("Error getting topic versions", error);
      throw error;
    }
  }

  /**
   * Updates a topic (creates a new version)
   */
  async updateTopic(
    topicId: string,
    name: string,
    content: string,
  ): Promise<Topic> {
    try {
      const currentTopic = await this.getTopicById(topicId);
      if (!currentTopic) {
        throw new Error(`Topic with ID ${topicId} not found`);
      }

      const newVersion = currentTopic.update(name, content);

      const topics = this.loadTopics();
      topics.push(newVersion);
      this.saveTopics(topics);

      this.logger.info(
        `Topic updated: ${topicId}, new version: ${newVersion.version}`,
      );
      return newVersion;
    } catch (error) {
      this.logger.error("Error updating topic", error);
      throw error;
    }
  }

  /**
   * Deletes a topic and all its versions
   */
  async deleteTopic(topicId: string): Promise<void> {
    try {
      const topics = this.loadTopics();
      const topicExists = topics.some((t) => t.originalId === topicId);

      if (!topicExists) {
        throw new Error(`Topic with ID ${topicId} not found`);
      }

      // Check if topic has children
      const hasChildren = topics.some((t) => t.parentId === topicId);
      if (hasChildren) {
        throw new Error(
          "Cannot delete topic with children. Delete children first.",
        );
      }

      // Remove all versions of the topic
      const filteredTopics = topics.filter((t) => t.originalId !== topicId);
      this.saveTopics(filteredTopics);

      this.logger.info(`Topic deleted: ${topicId}`);
    } catch (error) {
      this.logger.error("Error deleting topic", error);
      throw error;
    }
  }

  /**
   * Gets all topics (latest versions only)
   */
  async getAllTopics(): Promise<Topic[]> {
    try {
      const topics = this.loadTopics();
      const latestVersions = this.getLatestVersions(topics);
      return latestVersions;
    } catch (error) {
      this.logger.error("Error getting all topics", error);
      throw error;
    }
  }

  /**
   * Gets topic hierarchy tree starting from a specific topic
   */
  async getTopicTree(topicId: string): Promise<any> {
    try {
      const rootTopic = await this.getTopicById(topicId);
      if (!rootTopic) {
        throw new Error(`Topic with ID ${topicId} not found`);
      }

      const allTopics = await this.getAllTopics();
      const descendants = this.getAllDescendants(topicId, allTopics);
      const relevantTopics = [rootTopic, ...descendants];

      const tree = TopicHierarchyBuilder.buildTree(rootTopic, relevantTopics);

      return this.componentToJSON(tree);
    } catch (error) {
      this.logger.error("Error getting topic tree", error);
      throw error;
    }
  }

  /**
   * Gets all child topics of a parent (recursive)
   */
  async getChildTopics(parentId: string): Promise<Topic[]> {
    try {
      const allTopics = await this.getAllTopics();
      return this.getAllDescendants(parentId, allTopics);
    } catch (error) {
      this.logger.error("Error getting child topics", error);
      throw error;
    }
  }

  /**
   * Helper: Gets all descendants of a topic recursively
   */
  private getAllDescendants(parentId: string, allTopics: Topic[]): Topic[] {
    const descendants: Topic[] = [];
    const directChildren = allTopics.filter((t) => t.parentId === parentId);

    for (const child of directChildren) {
      descendants.push(child);
      const childDescendants = this.getAllDescendants(child.id, allTopics);
      descendants.push(...childDescendants);
    }

    return descendants;
  }

  /**
   * Helper: Converts composite component to JSON
   */
  private componentToJSON(component: any): any {
    const topic = component.getTopic();
    return {
      id: topic.id,
      name: topic.name,
      content: topic.content,
      version: topic.version,
      parentId: topic.parentId,
      originalId: topic.originalId,
      createdAt: topic.createdAt.toISOString(),
      updatedAt: topic.updatedAt.toISOString(),
      children: component
        .getChildren()
        .map((child: any) => this.componentToJSON(child)),
    };
  }

  /**
   * Helper: Gets latest version of each topic
   */
  private getLatestVersions(topics: Topic[]): Topic[] {
    const latestMap = new Map<string, Topic>();

    for (const topic of topics) {
      const existing = latestMap.get(topic.originalId);
      if (!existing || topic.version > existing.version) {
        latestMap.set(topic.originalId, topic);
      }
    }

    return Array.from(latestMap.values());
  }

  /**
   * Helper: Loads topics from database
   */
  private loadTopics(): Topic[] {
    const topicsData = this.database.getTopics();
    return topicsData.map((data) => this.topicFactory.createFromJSON(data));
  }

  /**
   * Helper: Saves topics to database
   */
  private saveTopics(topics: Topic[]): void {
    const topicsData = topics.map((topic) => topic.toJSONFlat());
    this.database.setTopics(topicsData);
    this.database.save();
  }
}
