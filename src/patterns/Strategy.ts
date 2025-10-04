import { User, UserRole } from "../models/User";

/**
 * Strategy Pattern for permission handling
 * Different strategies for different user roles
 */

/**
 * Interface for permission strategy
 */
export interface IPermissionStrategy {
  canRead(user: User, resourceOwnerId?: string): boolean;
  canCreate(user: User): boolean;
  canUpdate(user: User, resourceOwnerId?: string): boolean;
  canDelete(user: User, resourceOwnerId?: string): boolean;
}

/**
 * Admin permission strategy - full access
 */
export class AdminPermissionStrategy implements IPermissionStrategy {
  canRead(user: User, resourceOwnerId?: string): boolean {
    return true;
  }

  canCreate(user: User): boolean {
    return true;
  }

  canUpdate(user: User, resourceOwnerId?: string): boolean {
    return true;
  }

  canDelete(user: User, resourceOwnerId?: string): boolean {
    return true;
  }
}

/**
 * Editor permission strategy - can read, create, and update
 */
export class EditorPermissionStrategy implements IPermissionStrategy {
  canRead(user: User, resourceOwnerId?: string): boolean {
    return true;
  }

  canCreate(user: User): boolean {
    return true;
  }

  canUpdate(user: User, resourceOwnerId?: string): boolean {
    return true;
  }

  canDelete(user: User, resourceOwnerId?: string): boolean {
    return false;
  }
}

/**
 * Viewer permission strategy - read-only access
 */
export class ViewerPermissionStrategy implements IPermissionStrategy {
  canRead(user: User, resourceOwnerId?: string): boolean {
    return true;
  }

  canCreate(user: User): boolean {
    return false;
  }

  canUpdate(user: User, resourceOwnerId?: string): boolean {
    return false;
  }

  canDelete(user: User, resourceOwnerId?: string): boolean {
    return false;
  }
}

/**
 * Permission context that uses the appropriate strategy
 */
export class PermissionContext {
  private strategy: IPermissionStrategy;

  constructor(user: User) {
    this.strategy = this.getStrategyForRole(user.role);
  }

  /**
   * Factory method to get the appropriate strategy for a user role
   */
  private getStrategyForRole(role: UserRole): IPermissionStrategy {
    switch (role) {
      case UserRole.ADMIN:
        return new AdminPermissionStrategy();
      case UserRole.EDITOR:
        return new EditorPermissionStrategy();
      case UserRole.VIEWER:
        return new ViewerPermissionStrategy();
      default:
        return new ViewerPermissionStrategy();
    }
  }

  canRead(user: User, resourceOwnerId?: string): boolean {
    return this.strategy.canRead(user, resourceOwnerId);
  }

  canCreate(user: User): boolean {
    return this.strategy.canCreate(user);
  }

  canUpdate(user: User, resourceOwnerId?: string): boolean {
    return this.strategy.canUpdate(user, resourceOwnerId);
  }

  canDelete(user: User, resourceOwnerId?: string): boolean {
    return this.strategy.canDelete(user, resourceOwnerId);
  }
}
