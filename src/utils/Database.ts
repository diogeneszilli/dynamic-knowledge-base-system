import * as fs from "fs";
import * as path from "path";
import { Topic } from "../models/Topic";
import { Resource } from "../models/Resource";
import { User } from "../models/User";

/**
 * Database interface for storage operations
 */
export interface IDatabase {
  load(): Promise<void>;
  save(): Promise<void>;
  getTopics(): Topic[];
  getResources(): Resource[];
  getUsers(): User[];
  clear(): void;
}

/**
 * In-memory database with JSON file persistence
 * Singleton Pattern
 */
export class Database implements IDatabase {
  private static instance: Database;
  private dbPath: string;
  private data: {
    topics: any[];
    resources: any[];
    users: any[];
  };

  private constructor(dbPath: string) {
    this.dbPath = dbPath;
    this.data = {
      topics: [],
      resources: [],
      users: [],
    };
  }

  /**
   * Gets the singleton instance of the database
   */
  static getInstance(dbPath: string = "./data/database.json"): Database {
    if (!Database.instance) {
      Database.instance = new Database(dbPath);
    }
    return Database.instance;
  }

  /**
   * Loads data from JSON file
   */
  async load(): Promise<void> {
    try {
      if (fs.existsSync(this.dbPath)) {
        const fileContent = fs.readFileSync(this.dbPath, "utf-8");
        this.data = JSON.parse(fileContent);
      } else {
        await this.initializeDatabase();
      }
    } catch (error) {
      console.error("Error loading database:", error);
      throw new Error("Failed to load database");
    }
  }

  /**
   * Saves data to JSON file
   */
  async save(): Promise<void> {
    try {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.dbPath, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error("Error saving database:", error);
      throw new Error("Failed to save database");
    }
  }

  /**
   * Initializes database with default structure
   */
  private async initializeDatabase(): Promise<void> {
    this.data = {
      topics: [],
      resources: [],
      users: [],
    };
    await this.save();
  }

  /**
   * Gets all topics
   */
  getTopics(): any[] {
    return this.data.topics;
  }

  /**
   * Sets topics
   */
  setTopics(topics: any[]): void {
    this.data.topics = topics;
  }

  /**
   * Gets all resources
   */
  getResources(): any[] {
    return this.data.resources;
  }

  /**
   * Sets resources
   */
  setResources(resources: any[]): void {
    this.data.resources = resources;
  }

  /**
   * Gets all users
   */
  getUsers(): any[] {
    return this.data.users;
  }

  /**
   * Sets users
   */
  setUsers(users: any[]): void {
    this.data.users = users;
  }

  /**
   * Clears all data
   */
  clear(): void {
    this.data = {
      topics: [],
      resources: [],
      users: [],
    };
  }
}
