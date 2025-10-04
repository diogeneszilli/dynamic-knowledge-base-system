import { Topic } from "../models/Topic";

/**
 * Composite Pattern for hierarchical topic structure
 * Allows building tree structures of topics
 */

/**
 * Component interface for topic hierarchy
 */
export interface ITopicComponent {
  getId(): string;
  getName(): string;
  getChildren(): ITopicComponent[];
  addChild(child: ITopicComponent): void;
  removeChild(childId: string): void;
  display(indent?: number): string;
  getTotalDescendants(): number;
}

/**
 * Leaf node in the topic hierarchy (topic with no children)
 */
export class TopicLeaf implements ITopicComponent {
  constructor(private topic: Topic) {}

  getId(): string {
    return this.topic.id;
  }

  getName(): string {
    return this.topic.name;
  }

  getChildren(): ITopicComponent[] {
    return [];
  }

  addChild(child: ITopicComponent): void {
    throw new Error("Cannot add child to a leaf node");
  }

  removeChild(childId: string): void {
    throw new Error("Cannot remove child from a leaf node");
  }

  display(indent: number = 0): string {
    const spacing = "  ".repeat(indent);
    return `${spacing}- ${this.topic.name} (v${this.topic.version})`;
  }

  getTotalDescendants(): number {
    return 0;
  }

  getTopic(): Topic {
    return this.topic;
  }
}

/**
 * Composite node in the topic hierarchy (topic with children)
 */
export class TopicComposite implements ITopicComponent {
  private children: ITopicComponent[] = [];

  constructor(private topic: Topic) {}

  getId(): string {
    return this.topic.id;
  }

  getName(): string {
    return this.topic.name;
  }

  getChildren(): ITopicComponent[] {
    return this.children;
  }

  addChild(child: ITopicComponent): void {
    this.children.push(child);
    if (child instanceof TopicLeaf || child instanceof TopicComposite) {
      this.topic.addChild(child.getTopic());
    }
  }

  removeChild(childId: string): void {
    this.children = this.children.filter((child) => child.getId() !== childId);
    this.topic.removeChild(childId);
  }

  display(indent: number = 0): string {
    const spacing = "  ".repeat(indent);
    let result = `${spacing}+ ${this.topic.name} (v${this.topic.version})\n`;

    for (const child of this.children) {
      result += child.display(indent + 1) + "\n";
    }

    return result.trim();
  }

  getTotalDescendants(): number {
    let count = this.children.length;
    for (const child of this.children) {
      count += child.getTotalDescendants();
    }
    return count;
  }

  getTopic(): Topic {
    return this.topic;
  }
}

/**
 * Builder for creating topic hierarchies
 */
export class TopicHierarchyBuilder {
  /**
   * Builds a topic hierarchy from a flat list of topics
   */
  static buildHierarchy(topics: Topic[]): ITopicComponent[] {
    const topicMap = new Map<string, ITopicComponent>();
    const roots: ITopicComponent[] = [];

    // Create composite/leaf nodes for all topics
    for (const topic of topics) {
      const hasChildren = topics.some((t) => t.parentId === topic.id);
      const component = hasChildren
        ? new TopicComposite(topic)
        : new TopicLeaf(topic);
      topicMap.set(topic.id, component);
    }

    // Build the hierarchy
    for (const topic of topics) {
      const component = topicMap.get(topic.id);
      if (!component) continue;

      if (topic.parentId === null) {
        roots.push(component);
      } else {
        const parent = topicMap.get(topic.parentId);
        if (parent && parent instanceof TopicComposite) {
          parent.addChild(component);
        }
      }
    }

    return roots;
  }

  /**
   * Builds a single topic tree starting from a specific topic
   */
  static buildTree(rootTopic: Topic, allTopics: Topic[]): ITopicComponent {
    const hasChildren = allTopics.some((t) => t.parentId === rootTopic.id);
    const root = hasChildren
      ? new TopicComposite(rootTopic)
      : new TopicLeaf(rootTopic);

    if (hasChildren && root instanceof TopicComposite) {
      const children = allTopics.filter((t) => t.parentId === rootTopic.id);
      for (const child of children) {
        const childComponent = this.buildTree(child, allTopics);
        root.addChild(childComponent);
      }
    }

    return root;
  }
}
