import { Entity } from "./Entity";

export enum UserRole {
  ADMIN = "Admin",
  EDITOR = "Editor",
  VIEWER = "Viewer",
}

export class User extends Entity {
  constructor(
    id: string,
    public name: string,
    public email: string,
    public role: UserRole,
    createdAt: Date = new Date(),
  ) {
    super(id, createdAt, createdAt);
  }

  validate(): boolean {
    if (!this.name || this.name.trim().length === 0) {
      throw new Error("User name is required");
    }
    if (!this.email || !this.isValidEmail(this.email)) {
      throw new Error("Valid email is required");
    }
    if (!Object.values(UserRole).includes(this.role)) {
      throw new Error("Invalid user role");
    }
    return true;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isAdmin(): boolean {
    return this.role === UserRole.ADMIN;
  }

  canEdit(): boolean {
    return this.role === UserRole.ADMIN || this.role === UserRole.EDITOR;
  }

  toJSON(): Record<string, any> {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt.toISOString(),
    };
  }
}
