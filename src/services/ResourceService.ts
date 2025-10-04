import { Resource, ResourceType } from "../models/Resource";
import { ResourceFactory } from "../patterns/Factory";
import { Database } from "../utils/Database";
import { Logger } from "../utils/Logger";

export class ResourceService {
  private database: Database;
  private resourceFactory: ResourceFactory;
  private logger: Logger;

  constructor(database: Database) {
    this.database = database;
    this.resourceFactory = new ResourceFactory();
    this.logger = Logger.getInstance();
  }

  async createResource(
    topicId: string,
    url: string,
    description: string,
    type: ResourceType,
  ): Promise<Resource> {
    try {
      const resource = this.resourceFactory.create(
        topicId,
        url,
        description,
        type,
      );

      const resources = this.loadResources();
      resources.push(resource);
      this.saveResources(resources);

      this.logger.info(`Resource created: ${resource.id}`);
      return resource;
    } catch (error) {
      this.logger.error("Error creating resource", error);
      throw error;
    }
  }

  async getResourceById(resourceId: string): Promise<Resource | null> {
    try {
      const resources = this.loadResources();
      return resources.find((r) => r.id === resourceId) || null;
    } catch (error) {
      this.logger.error("Error getting resource", error);
      throw error;
    }
  }

  async getResourcesByTopicId(topicId: string): Promise<Resource[]> {
    try {
      const resources = this.loadResources();
      return resources.filter((r) => r.topicId === topicId);
    } catch (error) {
      this.logger.error("Error getting resources by topic", error);
      throw error;
    }
  }

  async updateResource(
    resourceId: string,
    url: string,
    description: string,
    type: ResourceType,
  ): Promise<Resource> {
    try {
      const resources = this.loadResources();
      const resource = resources.find((r) => r.id === resourceId);

      if (!resource) {
        throw new Error(`Resource with ID ${resourceId} not found`);
      }

      resource.update(url, description, type);
      this.saveResources(resources);

      this.logger.info(`Resource updated: ${resourceId}`);
      return resource;
    } catch (error) {
      this.logger.error("Error updating resource", error);
      throw error;
    }
  }

  async deleteResource(resourceId: string): Promise<void> {
    try {
      const resources = this.loadResources();
      const filteredResources = resources.filter((r) => r.id !== resourceId);

      if (resources.length === filteredResources.length) {
        throw new Error(`Resource with ID ${resourceId} not found`);
      }

      this.saveResources(filteredResources);
      this.logger.info(`Resource deleted: ${resourceId}`);
    } catch (error) {
      this.logger.error("Error deleting resource", error);
      throw error;
    }
  }

  async getAllResources(): Promise<Resource[]> {
    try {
      return this.loadResources();
    } catch (error) {
      this.logger.error("Error getting all resources", error);
      throw error;
    }
  }

  /**
   * Helper: Loads resources from database
   */
  private loadResources(): Resource[] {
    const resourcesData = this.database.getResources();
    return resourcesData.map((data) =>
      this.resourceFactory.createFromJSON(data),
    );
  }

  /**
   * Helper: Saves resources to database
   */
  private saveResources(resources: Resource[]): void {
    const resourcesData = resources.map((resource) => resource.toJSON());
    this.database.setResources(resourcesData);
    this.database.save();
  }
}
