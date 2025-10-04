import { User, UserRole } from "../models/User";
import { UserFactory } from "../patterns/Factory";
import { Database } from "../utils/Database";
import { Logger } from "../utils/Logger";
import { Token } from "../utils/Token";

export class UserService {
  private database: Database;
  private userFactory: UserFactory;
  private logger: Logger;
  private token: Token;

  constructor(database: Database) {
    this.database = database;
    this.userFactory = new UserFactory();
    this.logger = Logger.getInstance();
    this.token = Token.getInstance();
  }

  async createUser(name: string, email: string, role: UserRole): Promise<User> {
    try {
      // Check if email already exists
      const existingUser = await this.getUserByEmail(email);
      if (existingUser) {
        throw new Error("User with this email already exists");
      }

      const user = this.userFactory.create(name, email, role);

      const users = this.loadUsers();
      users.push(user);
      this.saveUsers(users);

      this.logger.info(`User created: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error("Error creating user", error);
      throw error;
    }
  }

  async getUserById(userId: string): Promise<User | null> {
    try {
      const users = this.loadUsers();
      return users.find((u) => u.id === userId) || null;
    } catch (error) {
      this.logger.error("Error getting user", error);
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const users = this.loadUsers();
      return users.find((u) => u.email === email) || null;
    } catch (error) {
      this.logger.error("Error getting user by email", error);
      throw error;
    }
  }

  async getAllUsers(): Promise<User[]> {
    try {
      return this.loadUsers();
    } catch (error) {
      this.logger.error("Error getting all users", error);
      throw error;
    }
  }

  async updateUser(
    userId: string,
    name: string,
    role: UserRole,
  ): Promise<User> {
    try {
      const users = this.loadUsers();
      const user = users.find((u) => u.id === userId);

      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }

      user.name = name;
      user.role = role;
      user.validate();

      this.saveUsers(users);
      this.logger.info(`User updated: ${userId}`);
      return user;
    } catch (error) {
      this.logger.error("Error updating user", error);
      throw error;
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      const users = this.loadUsers();
      const filteredUsers = users.filter((u) => u.id !== userId);

      if (users.length === filteredUsers.length) {
        throw new Error(`User with ID ${userId} not found`);
      }

      this.saveUsers(filteredUsers);
      this.logger.info(`User deleted: ${userId}`);
    } catch (error) {
      this.logger.error("Error deleting user", error);
      throw error;
    }
  }

  /**
   * Helper: Generates a token for a user
   */
  generateToken(user: User): string {
    return this.token.generateToken({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }

  /**
   * Helper: Loads users from database
   */
  private loadUsers(): User[] {
    const usersData = this.database.getUsers();
    return usersData.map((data) => this.userFactory.createFromJSON(data));
  }

  /**
   * Helper: Saves users to database
   */
  private saveUsers(users: User[]): void {
    const usersData = users.map((user) => user.toJSON());
    this.database.setUsers(usersData);
    this.database.save();
  }
}
