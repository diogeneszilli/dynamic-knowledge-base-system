/**
 * Abstract base class for all entities in the system
 * Implements common properties and methods following SOLID principles
 */
export abstract class Entity {
  constructor(
    public id: string,
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date(),
  ) {}

  /**
   * Updates the updatedAt timestamp
   */
  protected touch(): void {
    this.updatedAt = new Date();
  }

  /**
   * Abstract method to validate entity
   * Must be implemented by concrete classes (Template Method Pattern)
   */
  abstract validate(): boolean;

  /**
   * Abstract method to serialize entity to JSON
   */
  abstract toJSON(): Record<string, any>;
}

/**
 * Interface for entities that support versioning
 */
export interface IVersionable {
  version: number;
  createNewVersion(): IVersionable;
  getVersion(): number;
}

/**
 * Interface for entities that can be hierarchical
 */
export interface IHierarchical {
  parentId: string | null;
  getParent(): IHierarchical | null;
  getChildren(): IHierarchical[];
  addChild(child: IHierarchical): void;
}

/**
 * Interface for permission checking
 */
export interface IPermissionAware {
  canRead(userId: string): boolean;
  canWrite(userId: string): boolean;
  canDelete(userId: string): boolean;
}
