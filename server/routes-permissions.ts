import type { Express, Request, Response } from "express";
import { storage } from "./storage";
import { requireAuth, requireRole } from "./auth";
import { requireAdmin, requirePermission, PERMISSIONS, DEFAULT_ROLE_PERMISSIONS, logActivity } from "./permissions";
import type { User } from "@shared/schema";

export function registerPermissionRoutes(app: Express) {
  // Get all users
  app.get("/api/users", requireAuth, async (req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      res.json(usersWithoutPasswords);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Get all permissions
  app.get("/api/permissions", requireAdmin, async (req: Request, res: Response) => {
    try {
      const permissions = await storage.getAllPermissions();
      res.json(permissions);
    } catch (error) {
      console.error("Get permissions error:", error);
      res.status(500).json({ error: "Failed to fetch permissions" });
    }
  });

  // Get permissions for a specific role
  app.get("/api/permissions/role/:role", requireAuth, async (req: Request, res: Response) => {
    try {
      const { role } = req.params;
      const permissions = await storage.getRolePermissions(role);
      res.json(permissions);
    } catch (error) {
      console.error("Get role permissions error:", error);
      res.status(500).json({ error: "Failed to fetch role permissions" });
    }
  });

  // Assign permission to role
  app.post("/api/permissions/assign", requireAdmin, async (req: Request, res: Response) => {
    try {
      const { role, permissionId } = req.body;
      const user = req.user as User;

      const rolePermission = await storage.assignPermissionToRole({ role, permissionId });
      
      await logActivity(
        user.id,
        "assign_permission",
        "permissions",
        { role, permissionId },
        req.ip || req.socket.remoteAddress
      );

      res.json(rolePermission);
    } catch (error) {
      console.error("Assign permission error:", error);
      res.status(500).json({ error: "Failed to assign permission" });
    }
  });

  // Remove permission from role
  app.delete("/api/permissions/remove", requireAdmin, async (req: Request, res: Response) => {
    try {
      const { role, permissionId } = req.body;
      const user = req.user as User;

      await storage.removePermissionFromRole(role, permissionId);
      
      await logActivity(
        user.id,
        "remove_permission",
        "permissions",
        { role, permissionId },
        req.ip || req.socket.remoteAddress
      );

      res.json({ success: true });
    } catch (error) {
      console.error("Remove permission error:", error);
      res.status(500).json({ error: "Failed to remove permission" });
    }
  });

  // Initialize default permissions
  app.post("/api/permissions/initialize", requireAdmin, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;

      // Create all permissions
      const permissionsList = Object.values(PERMISSIONS);
      const createdPermissions: any = {};

      for (const permName of permissionsList) {
        try {
          const [module, ...actionParts] = permName.split('_');
          const permission = await storage.createPermission({
            name: permName,
            module: module,
            description: `Permission to ${actionParts.join(' ')} ${module}`,
          });
          createdPermissions[permName] = permission;
        } catch (error) {
          // Permission might already exist
          console.log(`Permission ${permName} might already exist`);
        }
      }

      // Fetch all permissions to get their IDs
      const allPermissions = await storage.getAllPermissions();
      const permissionMap = new Map(allPermissions.map(p => [p.name, p.id]));

      // Assign permissions to roles
      for (const [role, perms] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
        for (const permName of perms) {
          const permId = permissionMap.get(permName);
          if (permId) {
            try {
              await storage.assignPermissionToRole({
                role: role as any,
                permissionId: permId,
              });
            } catch (error) {
              // Assignment might already exist
              console.log(`Permission ${permName} might already be assigned to ${role}`);
            }
          }
        }
      }

      await logActivity(
        user.id,
        "initialize_permissions",
        "permissions",
        { permissionsCount: allPermissions.length },
        req.ip || req.socket.remoteAddress
      );

      res.json({ 
        success: true, 
        message: "Permissions initialized successfully",
        count: allPermissions.length 
      });
    } catch (error) {
      console.error("Initialize permissions error:", error);
      res.status(500).json({ error: "Failed to initialize permissions" });
    }
  });

  // Get activity logs
  app.get("/api/activity-logs", requirePermission(PERMISSIONS.VIEW_ACTIVITY_LOGS), async (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getActivityLogs(limit);
      
      // Fetch user details for each log
      const logsWithUsers = await Promise.all(
        logs.map(async (log) => {
          const user = await storage.getUser(log.userId);
          return {
            ...log,
            user: user ? {
              id: user.id,
              username: user.username,
              fullName: user.fullName,
              role: user.role,
            } : null,
          };
        })
      );

      res.json(logsWithUsers);
    } catch (error) {
      console.error("Get activity logs error:", error);
      res.status(500).json({ error: "Failed to fetch activity logs" });
    }
  });

  // Get activity logs for current user
  app.get("/api/activity-logs/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await storage.getActivityLogsByUser(user.id, limit);
      res.json(logs);
    } catch (error) {
      console.error("Get user activity logs error:", error);
      res.status(500).json({ error: "Failed to fetch activity logs" });
    }
  });

  // Get user's current permissions
  app.get("/api/permissions/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const permissions = await storage.getRolePermissions(user.role);
      res.json({ role: user.role, permissions });
    } catch (error) {
      console.error("Get user permissions error:", error);
      res.status(500).json({ error: "Failed to fetch user permissions" });
    }
  });

  // Update user role (admin only)
  app.patch("/api/users/:id/role", requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { role } = req.body;
      const adminUser = req.user as User;

      const updatedUser = await storage.updateUser(parseInt(id), { role });
      
      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      await logActivity(
        adminUser.id,
        "update_user_role",
        "users",
        { userId: parseInt(id), newRole: role, oldRole: updatedUser.role },
        req.ip || req.socket.remoteAddress
      );

      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Update user role error:", error);
      res.status(500).json({ error: "Failed to update user role" });
    }
  });

  // Get single user profile
  app.get("/api/users/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = await storage.getUser(parseInt(id));
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // Update user profile (admin or self)
  app.patch("/api/users/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const currentUser = req.user as User;
      const userId = parseInt(id);

      // Only admin or self can update
      if (currentUser.role !== "admin" && currentUser.id !== userId) {
        return res.status(403).json({ error: "You can only update your own profile" });
      }

      const { fullName, email, phone, isActive } = req.body;
      
      // Regular users cannot change their active status
      const updateData: any = { fullName, email, phone };
      if (currentUser.role === "admin" && isActive !== undefined) {
        updateData.isActive = isActive;
      }

      const updatedUser = await storage.updateUser(userId, updateData);
      
      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      await logActivity(
        currentUser.id,
        "update_user_profile",
        "users",
        { userId, updatedFields: Object.keys(updateData) },
        req.ip || req.socket.remoteAddress
      );

      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // Toggle user active status (admin only)
  app.patch("/api/users/:id/toggle-active", requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const adminUser = req.user as User;
      const userId = parseInt(id);

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const updatedUser = await storage.updateUser(userId, { isActive: !user.isActive });

      await logActivity(
        adminUser.id,
        "toggle_user_status",
        "users",
        { userId, newStatus: !user.isActive },
        req.ip || req.socket.remoteAddress
      );

      const { password, ...userWithoutPassword } = updatedUser!;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Toggle user status error:", error);
      res.status(500).json({ error: "Failed to toggle user status" });
    }
  });

  // Delete user (admin only)
  app.delete("/api/users/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const adminUser = req.user as User;
      const userId = parseInt(id);

      // Cannot delete yourself
      if (adminUser.id === userId) {
        return res.status(400).json({ error: "Cannot delete your own account" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Instead of actually deleting, we deactivate the user
      await storage.updateUser(userId, { isActive: false });

      await logActivity(
        adminUser.id,
        "delete_user",
        "users",
        { userId, username: user.username },
        req.ip || req.socket.remoteAddress
      );

      res.json({ success: true, message: "User deactivated successfully" });
    } catch (error) {
      console.error("Delete user error:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });
}
