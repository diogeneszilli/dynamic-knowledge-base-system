import { TopicService } from "../src/services/TopicService";
import { Database } from "../src/utils/Database";

describe("TopicService", () => {
  let topicService: TopicService;
  let database: Database;

  beforeEach(async () => {
    database = Database.getInstance(":memory:");
    await database.load();
    database.clear();
    topicService = new TopicService(database);
  });

  afterEach(() => {
    database.clear();
  });

  describe("createTopic", () => {
    it("should create a new topic successfully", async () => {
      const topic = await topicService.createTopic(
        "Test Topic",
        "Test Content",
      );

      expect(topic).toBeDefined();
      expect(topic.name).toBe("Test Topic");
      expect(topic.content).toBe("Test Content");
      expect(topic.version).toBe(1);
      expect(topic.parentId).toBeNull();
    });

    it("should create a child topic with parent", async () => {
      const parent = await topicService.createTopic("Parent", "Parent Content");
      const child = await topicService.createTopic(
        "Child",
        "Child Content",
        parent.id,
      );

      expect(child.parentId).toBe(parent.id);
    });

    it("should throw error if parent does not exist", async () => {
      await expect(
        topicService.createTopic("Child", "Content", "non-existent-id"),
      ).rejects.toThrow();
    });
  });

  describe("updateTopic", () => {
    it("should create a new version when updating", async () => {
      const topic = await topicService.createTopic(
        "Original",
        "Original Content",
      );
      const updated = await topicService.updateTopic(
        topic.id,
        "Updated",
        "Updated Content",
      );

      expect(updated.version).toBe(2);
      expect(updated.name).toBe("Updated");
      expect(updated.content).toBe("Updated Content");
      expect(updated.originalId).toBe(topic.originalId);
    });

    it("should keep previous versions intact", async () => {
      const topic = await topicService.createTopic("V1", "Content V1");
      await topicService.updateTopic(topic.id, "V2", "Content V2");

      const versions = await topicService.getTopicVersions(topic.originalId);
      expect(versions).toHaveLength(2);
      expect(versions[0].version).toBe(1);
      expect(versions[1].version).toBe(2);
    });
  });

  describe("getTopicById", () => {
    it("should return latest version by default", async () => {
      const topic = await topicService.createTopic("Test", "Content");
      await topicService.updateTopic(topic.id, "Updated", "Updated Content");

      const latest = await topicService.getTopicById(topic.id);
      expect(latest?.version).toBe(2);
      expect(latest?.name).toBe("Updated");
    });

    it("should return specific version when requested", async () => {
      const topic = await topicService.createTopic("Test", "Content");
      await topicService.updateTopic(topic.id, "Updated", "Updated Content");

      const v1 = await topicService.getTopicById(topic.originalId, 1);
      expect(v1?.version).toBe(1);
      expect(v1?.name).toBe("Test");
    });

    it("should return null for non-existent topic", async () => {
      const topic = await topicService.getTopicById("non-existent");
      expect(topic).toBeNull();
    });
  });

  describe("getTopicTree", () => {
    it("should return hierarchical tree structure", async () => {
      const root = await topicService.createTopic("Root", "Root Content");
      const child1 = await topicService.createTopic(
        "Child 1",
        "Content 1",
        root.id,
      );
      const child2 = await topicService.createTopic(
        "Child 2",
        "Content 2",
        root.id,
      );
      const grandchild = await topicService.createTopic(
        "Grandchild",
        "GC Content",
        child1.id,
      );

      const tree = await topicService.getTopicTree(root.id);

      expect(tree.id).toBe(root.id);
      expect(tree.children).toHaveLength(2);
      expect(tree.children[0].children).toHaveLength(1);
    });
  });

  describe("deleteTopic", () => {
    it("should delete topic and all versions", async () => {
      const topic = await topicService.createTopic("Test", "Content");
      await topicService.updateTopic(topic.id, "Updated", "Updated Content");

      await topicService.deleteTopic(topic.id);

      const versions = await topicService.getTopicVersions(topic.originalId);
      expect(versions).toHaveLength(0);
    });

    it("should throw error when deleting topic with children", async () => {
      const parent = await topicService.createTopic("Parent", "Content");
      await topicService.createTopic("Child", "Content", parent.id);

      await expect(topicService.deleteTopic(parent.id)).rejects.toThrow(
        "Cannot delete topic with children",
      );
    });
  });
});
