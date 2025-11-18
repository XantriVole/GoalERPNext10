import { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import type { User } from "@shared/schema";

// Permission checking middleware
export function requirePermission(permissionName: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const user = req.user as User;
    
    try {
      const hasPermission = await storage.checkUserPermission(user.role, permissionName);
      
      if (!hasPermission) {
        await storage.logActivity({
          userId: user.id,
          action: "access_denied",
          module: "permissions",
          details: { permission: permissionName },
          ipAddress: req.ip || req.socket.remoteAddress,
        });
        
        return res.status(403).json({ 
          error: "Insufficient permissions", 
          required: permissionName 
        });
      }
      
      next();
    } catch (error) {
      console.error("Permission check error:", error);
      return res.status(500).json({ error: "Permission check failed" });
    }
  };
}

// Check if user is admin
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const user = req.user as User;
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }

  next();
}

// Log user activity
export async function logActivity(
  userId: number,
  action: string,
  module: string,
  details?: any,
  ipAddress?: string
) {
  try {
    await storage.logActivity({
      userId,
      action,
      module,
      details,
      ipAddress,
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}

// Define all available permissions
export const PERMISSIONS = {
  // User Management
  VIEW_USERS: "view_users",
  CREATE_USER: "create_user",
  UPDATE_USER: "update_user",
  DELETE_USER: "delete_user",
  MANAGE_ROLES: "manage_roles",
  
  // Project Management
  VIEW_PROJECTS: "view_projects",
  CREATE_PROJECT: "create_project",
  UPDATE_PROJECT: "update_project",
  DELETE_PROJECT: "delete_project",
  
  // Inventory Management
  VIEW_INVENTORY: "view_inventory",
  CREATE_INVENTORY: "create_inventory",
  UPDATE_INVENTORY: "update_inventory",
  DELETE_INVENTORY: "delete_inventory",
  
  // Purchase Management
  VIEW_PURCHASES: "view_purchases",
  CREATE_PURCHASE: "create_purchase",
  APPROVE_PURCHASE: "approve_purchase",
  DELETE_PURCHASE: "delete_purchase",
  
  // Concrete & Dispatch
  VIEW_CONCRETE: "view_concrete",
  CREATE_CONCRETE: "create_concrete",
  DISPATCH_CONCRETE: "dispatch_concrete",
  
  // HR Management
  VIEW_WORKERS: "view_workers",
  MANAGE_WORKERS: "manage_workers",
  VIEW_ATTENDANCE: "view_attendance",
  MANAGE_ATTENDANCE: "manage_attendance",
  VIEW_PAYROLL: "view_payroll",
  MANAGE_PAYROLL: "manage_payroll",
  
  // Reports & Analytics
  VIEW_REPORTS: "view_reports",
  EXPORT_DATA: "export_data",
  VIEW_ACTIVITY_LOGS: "view_activity_logs",
} as const;

// Default permissions for each role
export const DEFAULT_ROLE_PERMISSIONS = {
  admin: Object.values(PERMISSIONS), // Admin has all permissions
  
  project_manager: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_PROJECTS,
    PERMISSIONS.CREATE_PROJECT,
    PERMISSIONS.UPDATE_PROJECT,
    PERMISSIONS.VIEW_INVENTORY,
    PERMISSIONS.VIEW_PURCHASES,
    PERMISSIONS.CREATE_PURCHASE,
    PERMISSIONS.VIEW_CONCRETE,
    PERMISSIONS.CREATE_CONCRETE,
    PERMISSIONS.VIEW_WORKERS,
    PERMISSIONS.VIEW_ATTENDANCE,
    PERMISSIONS.VIEW_PAYROLL,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_DATA,
  ],
  
  inventory_manager: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_PROJECTS,
    PERMISSIONS.VIEW_INVENTORY,
    PERMISSIONS.CREATE_INVENTORY,
    PERMISSIONS.UPDATE_INVENTORY,
    PERMISSIONS.VIEW_PURCHASES,
    PERMISSIONS.CREATE_PURCHASE,
    PERMISSIONS.VIEW_REPORTS,
  ],
  
  dispatcher: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_PROJECTS,
    PERMISSIONS.VIEW_CONCRETE,
    PERMISSIONS.DISPATCH_CONCRETE,
    PERMISSIONS.VIEW_REPORTS,
  ],
  
  driver: [
    PERMISSIONS.VIEW_CONCRETE,
    PERMISSIONS.VIEW_PROJECTS,
  ],
  
  supplier: [
    PERMISSIONS.VIEW_PURCHASES,
    PERMISSIONS.VIEW_INVENTORY,
  ],
  
  accountant: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_PROJECTS,
    PERMISSIONS.VIEW_INVENTORY,
    PERMISSIONS.VIEW_PURCHASES,
    PERMISSIONS.APPROVE_PURCHASE,
    PERMISSIONS.VIEW_WORKERS,
    PERMISSIONS.VIEW_ATTENDANCE,
    PERMISSIONS.VIEW_PAYROLL,
    PERMISSIONS.MANAGE_PAYROLL,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_DATA,
    PERMISSIONS.VIEW_ACTIVITY_LOGS,
  ],
};
