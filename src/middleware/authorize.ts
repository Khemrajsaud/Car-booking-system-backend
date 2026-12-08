import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "@/types";

/**
 * Role-based authorization. Attach after `authenticate`.
 * Allows the request only when req.user.role is one of the given roles.
 */
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const role = (req.user as { role?: UserRole } | undefined)?.role;
    if (!role || !allowedRoles.includes(role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };
};
