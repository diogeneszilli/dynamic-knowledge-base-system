import { Topic } from "../models/Topic";

/**
 * Custom implementation of BFS algorithm to find shortest path
 * between two topics in the hierarchy without using graph libraries
 */
export class PathFindingService {
  /**
   * Finds the shortest path between two topics using Breadth-First Search (BFS) algorithm
   *
   * @param startTopicId - Starting topic ID
   * @param endTopicId - Target topic ID
   * @param allTopics - All topics in the system
   * @returns Array of topic IDs representing the path, or null if no path exists
   */
  findShortestPath(
    startTopicId: string,
    endTopicId: string,
    allTopics: Topic[],
  ): string[] | null {
    // Validate input
    if (startTopicId === endTopicId) {
      return [startTopicId];
    }

    const topicMap = this.buildTopicMap(allTopics);

    if (!topicMap.has(startTopicId) || !topicMap.has(endTopicId)) {
      return null;
    }

    // Build adjacency graph (both parent-child and child-parent relationships)
    const graph = this.buildGraph(allTopics);

    // BFS implementation
    const queue: Array<{ topicId: string; path: string[] }> = [];
    const visited = new Set<string>();

    // Initialize queue with start topic
    queue.push({ topicId: startTopicId, path: [startTopicId] });
    visited.add(startTopicId);

    while (queue.length > 0) {
      const current = queue.shift()!;

      // Check if we reached the target
      if (current.topicId === endTopicId) {
        return current.path;
      }

      // Get all neighbors (connected topics)
      const neighbors = graph.get(current.topicId) || [];

      for (const neighborId of neighbors) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push({
            topicId: neighborId,
            path: [...current.path, neighborId],
          });
        }
      }
    }

    // No path found
    return null;
  }

  /**
   * Builds a map of topic ID to topic
   */
  private buildTopicMap(topics: Topic[]): Map<string, Topic> {
    const map = new Map<string, Topic>();
    for (const topic of topics) {
      map.set(topic.id, topic);
    }
    return map;
  }

  /**
   * Builds an adjacency graph from topics
   * Creates bidirectional connections (parent-child and child-parent)
   */
  private buildGraph(topics: Topic[]): Map<string, string[]> {
    const graph = new Map<string, string[]>();

    // Initialize graph with all topic IDs
    for (const topic of topics) {
      if (!graph.has(topic.id)) {
        graph.set(topic.id, []);
      }
    }

    // Add edges (both directions)
    for (const topic of topics) {
      if (topic.parentId) {
        // Add parent to child's neighbors
        const childNeighbors = graph.get(topic.id) || [];
        if (!childNeighbors.includes(topic.parentId)) {
          childNeighbors.push(topic.parentId);
        }
        graph.set(topic.id, childNeighbors);

        // Add child to parent's neighbors
        const parentNeighbors = graph.get(topic.parentId) || [];
        if (!parentNeighbors.includes(topic.id)) {
          parentNeighbors.push(topic.id);
        }
        graph.set(topic.parentId, parentNeighbors);
      }
    }

    return graph;
  }

  /**
   * Calculates the distance (number of edges) between two topics
   */
  getDistance(
    startTopicId: string,
    endTopicId: string,
    allTopics: Topic[],
  ): number {
    const path = this.findShortestPath(startTopicId, endTopicId, allTopics);
    return path ? path.length - 1 : -1;
  }

  /**
   * Finds all paths between two topics (not just the shortest)
   * Uses Depth-First Search (DFS)
   */
  findAllPaths(
    startTopicId: string,
    endTopicId: string,
    allTopics: Topic[],
    maxDepth: number = 10,
  ): string[][] {
    if (startTopicId === endTopicId) {
      return [[startTopicId]];
    }

    const topicMap = this.buildTopicMap(allTopics);

    if (!topicMap.has(startTopicId) || !topicMap.has(endTopicId)) {
      return [];
    }

    const graph = this.buildGraph(allTopics);
    const allPaths: string[][] = [];
    const visited = new Set<string>();

    this.dfs(
      startTopicId,
      endTopicId,
      graph,
      visited,
      [startTopicId],
      allPaths,
      maxDepth,
    );

    return allPaths;
  }

  /**
   * Depth-First Search helper for finding all paths
   */
  private dfs(
    currentId: string,
    targetId: string,
    graph: Map<string, string[]>,
    visited: Set<string>,
    path: string[],
    allPaths: string[][],
    maxDepth: number,
  ): void {
    if (path.length > maxDepth) {
      return;
    }

    if (currentId === targetId) {
      allPaths.push([...path]);
      return;
    }

    visited.add(currentId);

    const neighbors = graph.get(currentId) || [];
    for (const neighborId of neighbors) {
      if (!visited.has(neighborId)) {
        path.push(neighborId);
        this.dfs(
          neighborId,
          targetId,
          graph,
          visited,
          path,
          allPaths,
          maxDepth,
        );
        path.pop();
      }
    }

    visited.delete(currentId);
  }
}
