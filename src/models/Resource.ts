import { Entity } from "./Entity";

export enum ResourceType {
  VIDEO = "video",
  ARTICLE = "article",
  PDF = "pdf",
  LINK = "link",
  IMAGE = "image",
}

export class Resource extends Entity {
  constructor(
    id: string,
    public topicId: string,
    public url: string,
    public description: string,
    public type: ResourceType,
    createdAt: Date = new Date(),
    updatedAt: Date = new Date(),
  ) {
    super(id, createdAt, updatedAt);
  }

  validate(): boolean {
    if (!this.topicId || this.topicId.trim().length === 0) {
      throw new Error("Topic ID is required");
    }
    if (!this.url || !this.isValidUrl(this.url)) {
      throw new Error("Valid URL is required");
    }
    if (!this.description || this.description.trim().length === 0) {
      throw new Error("Resource description is required");
    }
    if (!Object.values(ResourceType).includes(this.type)) {
      throw new Error("Invalid resource type");
    }
    return true;
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  update(url: string, description: string, type: ResourceType): void {
    this.url = url;
    this.description = description;
    this.type = type;
    this.touch();
  }

  toJSON(): Record<string, any> {
    return {
      id: this.id,
      topicId: this.topicId,
      url: this.url,
      description: this.description,
      type: this.type,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
