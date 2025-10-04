import { Entity, IVersionable, IHierarchical } from "./Entity";

/**
 * Topic entity with versioning and hierarchical support
 * Implements Composite Pattern for hierarchical structure
 */
export class Topic extends Entity implements IVersionable, IHierarchical {
  private children: Topic[] = [];

  constructor(
    id: string,
    public name: string,
    public content: string,
    public version: number = 1,
    public parentId: string | null = null,
    public originalId: string = id, // Track the original topic ID across versions
    createdAt: Date = new Date(),
    updatedAt: Date = new Date(),
  ) {
    super(id, createdAt, updatedAt);
  }

  /**
   * Validates topic data
   */
  validate(): boolean {
    if (!this.name || this.name.trim().length === 0) {
      throw new Error("Topic name is required");
    }
    if (!this.content || this.content.trim().length === 0) {
      throw new Error("Topic content is required");
    }
    if (this.version < 1) {
      throw new Error("Topic version must be at least 1");
    }
    return true;
  }

  /**
   * Creates a new version of the topic
   * Factory Method Pattern
   */
  createNewVersion(): Topic {
    const newTopic = new Topic(
      this.generateVersionId(),
      this.name,
      this.content,
      this.version + 1,
      this.parentId,
      this.originalId,
      this.createdAt,
      new Date(),
    );
    return newTopic;
  }

  /**
   * Generates a unique ID for the new version
   */
  private generateVersionId(): string {
    return `${this.originalId}_v${this.version + 1}`;
  }

  /**
   * Gets the current version number
   */
  getVersion(): number {
    return this.version;
  }

  /**
   * Updates topic content and increments version
   */
  update(name: string, content: string): Topic {
    const newVersion = this.createNewVersion();
    newVersion.name = name;
    newVersion.content = content;
    newVersion.touch();
    return newVersion;
  }

  /**
   * Gets parent topic reference (to be resolved by service layer)
   */
  getParent(): Topic | null {
    return null; // Resolved by service layer
  }

  /**
   * Gets child topics
   */
  getChildren(): Topic[] {
    return this.children;
  }

  /**
   * Adds a child topic
   */
  addChild(child: Topic): void {
    if (!this.children.find((c) => c.id === child.id)) {
      this.children.push(child);
    }
  }

  /**
   * Removes a child topic
   */
  removeChild(childId: string): void {
    this.children = this.children.filter((c) => c.id !== childId);
  }

  /**
   * Checks if topic is a root topic
   */
  isRoot(): boolean {
    return this.parentId === null;
  }

  /**
   * Serializes topic to JSON
   */
  toJSON(): Record<string, any> {
    return {
      id: this.id,
      name: this.name,
      content: this.content,
      version: this.version,
      parentId: this.parentId,
      originalId: this.originalId,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
      children: this.children.map((child) => child.toJSON()),
    };
  }

  /**
   * Serializes topic to JSON without children (flat structure)
   */
  toJSONFlat(): Record<string, any> {
    return {
      id: this.id,
      name: this.name,
      content: this.content,
      version: this.version,
      parentId: this.parentId,
      originalId: this.originalId,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
