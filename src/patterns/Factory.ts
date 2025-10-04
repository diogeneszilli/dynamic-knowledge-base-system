import { v4 as uuidv4 } from "uuid";
import { Topic } from "../models/Topic";
import { Resource, ResourceType } from "../models/Resource";
import { User, UserRole } from "../models/User";

/**
 * Abstract Factory for creating entities
 * Factory Pattern implementation
 */
export abstract class EntityFactory<T> {
  abstract create(...args: any[]): T;
}

/**
 * Factory for creating Topic instances
 */
export class TopicFactory extends EntityFactory<Topic> {
  /**
   * Creates a new topic
   */
  create(
    name: string,
    content: string,
    parentId: string | null = null,
    id: string = uuidv4(),
  ): Topic {
    const topic = new Topic(
      id,
      name,
      content,
      1,
      parentId,
      id, // originalId is same as id for new topics
    );
    topic.validate();
    return topic;
  }

  /**
   * Creates a new version of an existing topic
   */
  createVersion(existingTopic: Topic): Topic {
    const newVersion = existingTopic.createNewVersion();
    newVersion.validate();
    return newVersion;
  }

  /**
   * Creates a topic from JSON data
   */
  createFromJSON(data: any): Topic {
    const topic = new Topic(
      data.id,
      data.name,
      data.content,
      data.version || 1,
      data.parentId || null,
      data.originalId || data.id,
      data.createdAt ? new Date(data.createdAt) : new Date(),
      data.updatedAt ? new Date(data.updatedAt) : new Date(),
    );
    topic.validate();
    return topic;
  }
}

/**
 * Factory for creating Resource instances
 */
export class ResourceFactory extends EntityFactory<Resource> {
  /**
   * Creates a new resource
   */
  create(
    topicId: string,
    url: string,
    description: string,
    type: ResourceType,
    id: string = uuidv4(),
  ): Resource {
    const resource = new Resource(id, topicId, url, description, type);
    resource.validate();
    return resource;
  }

  /**
   * Creates a resource from JSON data
   */
  createFromJSON(data: any): Resource {
    const resource = new Resource(
      data.id,
      data.topicId,
      data.url,
      data.description,
      data.type,
      data.createdAt ? new Date(data.createdAt) : new Date(),
      data.updatedAt ? new Date(data.updatedAt) : new Date(),
    );
    resource.validate();
    return resource;
  }
}

/**
 * Factory for creating User instances
 */
export class UserFactory extends EntityFactory<User> {
  /**
   * Creates a new user
   */
  create(
    name: string,
    email: string,
    role: UserRole,
    id: string = uuidv4(),
  ): User {
    const user = new User(id, name, email, role);
    user.validate();
    return user;
  }

  /**
   * Creates a user from JSON data
   */
  createFromJSON(data: any): User {
    const user = new User(
      data.id,
      data.name,
      data.email,
      data.role,
      data.createdAt ? new Date(data.createdAt) : new Date(),
    );
    user.validate();
    return user;
  }
}
