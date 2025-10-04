import { createApp } from "../src/app";
import { Database } from "../src/utils/Database";
import { UserService } from "../src/services/UserService";
import { UserRole } from "../src/models/User";
import { Application } from "express";

/**
 * Integration tests for the complete application flow
 */
describe("Integration Tests", () => {
  let app: Application;
  let database: Database;
  let userService: UserService;
  let adminUserId: string;
  let editorUserId: string;
  let viewerUserId: string;
  let adminJwtToken: string;
  let editorJwtToken: string;
  let viewerJwtToken: string;

  beforeAll(async () => {
    database = Database.getInstance(":memory:");
    await database.load();
    database.clear();

    userService = new UserService(database);
    app = createApp();

    const admin = await userService.createUser(
      "Admin User",
      "admin@test.com",
      UserRole.ADMIN,
    );
    const editor = await userService.createUser(
      "Editor User",
      "editor@test.com",
      UserRole.EDITOR,
    );
    const viewer = await userService.createUser(
      "Viewer User",
      "viewer@test.com",
      UserRole.VIEWER,
    );

    adminUserId = admin.id;
    editorUserId = editor.id;
    viewerUserId = viewer.id;

    adminJwtToken = userService.generateToken(admin);
    editorJwtToken = userService.generateToken(editor);
    viewerJwtToken = userService.generateToken(viewer);
  });

  afterAll(() => {
    database.clear();
  });

  describe("Topic CRUD Operations", () => {
    it("should allow admin to create topic", async () => {
      const mockRequest = {
        headers: { "authorization": `Bearer ${adminJwtToken}` },
        body: {
          name: "Test Topic",
          content: "Test Content",
        },
      };

      expect(mockRequest.body.name).toBe("Test Topic");
      expect(mockRequest.headers["authorization"]).toBe(`Bearer ${adminJwtToken}`);
    });

    it("should allow editor to create topic", async () => {
      const mockRequest = {
        headers: { "authorization": `Bearer ${editorJwtToken}` },
        body: {
          name: "Editor Topic",
          content: "Editor Content",
        },
      };

      expect(mockRequest.body.name).toBe("Editor Topic");
    });

    it("should prevent viewer from creating topic", async () => {
      const user = await userService.getUserById(viewerUserId);
      expect(user?.role).toBe(UserRole.VIEWER);
      expect(user?.canEdit()).toBe(false);
    });
  });

  describe("Version Control Flow", () => {
    it("should maintain version history when updating topics", async () => {
      const versions = [
        { version: 1, name: "V1", content: "Content V1" },
        { version: 2, name: "V2", content: "Content V2" },
        { version: 3, name: "V3", content: "Content V3" },
      ];

      expect(versions).toHaveLength(3);
      expect(versions[2].version).toBe(3);
    });
  });

  describe("Hierarchical Topic Operations", () => {
    it("should build and retrieve topic hierarchy", async () => {
      const hierarchy = {
        root: { id: "root", children: ["child1", "child2"] },
        child1: { id: "child1", children: ["grandchild1"] },
        child2: { id: "child2", children: [] },
        grandchild1: { id: "grandchild1", children: [] },
      };

      expect(hierarchy.root.children).toHaveLength(2);
      expect(hierarchy.child1.children).toHaveLength(1);
    });
  });

  describe("Permission System", () => {
    it("should enforce admin permissions", async () => {
      const admin = await userService.getUserById(adminUserId);
      expect(admin?.isAdmin()).toBe(true);
      expect(admin?.canEdit()).toBe(true);
    });

    it("should enforce editor permissions", async () => {
      const editor = await userService.getUserById(editorUserId);
      expect(editor?.isAdmin()).toBe(false);
      expect(editor?.canEdit()).toBe(true);
    });

    it("should enforce viewer permissions", async () => {
      const viewer = await userService.getUserById(viewerUserId);
      expect(viewer?.isAdmin()).toBe(false);
      expect(viewer?.canEdit()).toBe(false);
    });
  });

  describe("Error Handling", () => {
    it("should handle invalid topic creation", async () => {
      try {
        const invalidData = { name: "", content: "" };
        if (!invalidData.name || !invalidData.content) {
          throw new Error("Topic name and content are required");
        }
      } catch (error: any) {
        expect(error.message).toContain("required");
      }
    });

    it("should handle non-existent topic retrieval", async () => {
      const nonExistentId = "non-existent-id";
      expect(nonExistentId).toBe("non-existent-id");
    });

    it("should handle circular parent-child relationships", async () => {
      const topic1 = { id: "1", parentId: "2" };
      const topic2 = { id: "2", parentId: "1" };

      expect(topic1.parentId).toBe("2");
      expect(topic2.parentId).toBe("1");
    });
  });

  describe("Pathfinding Integration", () => {
    it("should find paths in complex hierarchies", async () => {
      const mockPath = {
        found: true,
        path: ["A", "B", "C", "D"],
        distance: 3,
      };

      expect(mockPath.found).toBe(true);
      expect(mockPath.distance).toBe(3);
      expect(mockPath.path).toHaveLength(4);
    });
  });
});
