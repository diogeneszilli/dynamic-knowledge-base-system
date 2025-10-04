import { PathFindingService } from "../src/services/PathFindingService";
import { Topic } from "../src/models/Topic";

describe("PathFindingService", () => {
  let pathFindingService: PathFindingService;
  let topics: Topic[];

  beforeEach(() => {
    pathFindingService = new PathFindingService();

    // Create a test hierarchy:
    //     A
    //    / \
    //   B   C
    //  / \   \
    // D   E   F
    //      \
    //       G

    topics = [
      new Topic("A", "Topic A", "Content A", 1, null, "A"),
      new Topic("B", "Topic B", "Content B", 1, "A", "B"),
      new Topic("C", "Topic C", "Content C", 1, "A", "C"),
      new Topic("D", "Topic D", "Content D", 1, "B", "D"),
      new Topic("E", "Topic E", "Content E", 1, "B", "E"),
      new Topic("F", "Topic F", "Content F", 1, "C", "F"),
      new Topic("G", "Topic G", "Content G", 1, "E", "G"),
    ];
  });

  describe("findShortestPath", () => {
    it("should find shortest path between parent and child", () => {
      const path = pathFindingService.findShortestPath("A", "D", topics);

      expect(path).toBeDefined();
      expect(path).toEqual(["A", "B", "D"]);
    });

    it("should find shortest path between siblings", () => {
      const path = pathFindingService.findShortestPath("B", "C", topics);

      expect(path).toBeDefined();
      expect(path).toEqual(["B", "A", "C"]);
    });

    it("should find shortest path between cousins", () => {
      const path = pathFindingService.findShortestPath("D", "F", topics);

      expect(path).toBeDefined();
      expect(path).toEqual(["D", "B", "A", "C", "F"]);
    });

    it("should find path from child to ancestor", () => {
      const path = pathFindingService.findShortestPath("G", "A", topics);

      expect(path).toBeDefined();
      expect(path).toEqual(["G", "E", "B", "A"]);
    });

    it("should return single element array for same start and end", () => {
      const path = pathFindingService.findShortestPath("A", "A", topics);

      expect(path).toEqual(["A"]);
    });

    it("should return null when no path exists", () => {
      const isolatedTopic = new Topic(
        "Z",
        "Topic Z",
        "Content Z",
        1,
        null,
        "Z",
      );
      const topicsWithIsolated = [...topics, isolatedTopic];

      const path = pathFindingService.findShortestPath(
        "A",
        "Z",
        topicsWithIsolated,
      );

      expect(path).toBeNull();
    });

    it("should return null for non-existent topics", () => {
      const path = pathFindingService.findShortestPath(
        "A",
        "NonExistent",
        topics,
      );

      expect(path).toBeNull();
    });
  });

  describe("getDistance", () => {
    it("should calculate correct distance", () => {
      const distance = pathFindingService.getDistance("A", "D", topics);
      expect(distance).toBe(2);
    });

    it("should return 0 for same topic", () => {
      const distance = pathFindingService.getDistance("A", "A", topics);
      expect(distance).toBe(0);
    });

    it("should return -1 when no path exists", () => {
      const distance = pathFindingService.getDistance(
        "A",
        "NonExistent",
        topics,
      );
      expect(distance).toBe(-1);
    });
  });

  describe("findAllPaths", () => {
    it("should find all possible paths", () => {
      const paths = pathFindingService.findAllPaths("D", "F", topics);

      expect(paths.length).toBeGreaterThan(0);
      expect(paths[0]).toEqual(["D", "B", "A", "C", "F"]);
    });

    it("should respect max depth limit", () => {
      const paths = pathFindingService.findAllPaths("D", "F", topics, 3);

      expect(paths).toHaveLength(0); // Path is longer than max depth
    });

    it("should return single path for same start and end", () => {
      const paths = pathFindingService.findAllPaths("A", "A", topics);

      expect(paths).toEqual([["A"]]);
    });
  });
});
