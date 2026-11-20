import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { ROLES } from "@starter/types";
import { SuperadminService } from "../superadmin.service.js";
import { User } from "../../auth/models/user.model.js";
import { Session } from "../../auth/models/session.model.js";

describe("Superadmin Security Laws & Invariants Suite", () => {
  const service = new SuperadminService();
  const mockSuperadminId = new mongoose.Types.ObjectId().toString();
  const mockAdminId = new mongoose.Types.ObjectId().toString();
  const mockTargetUserId = new mongoose.Types.ObjectId().toString();

  it("Law 1: should reject role mutation if operator is not a superadmin", async () => {
    // Mock operator with ADMIN role (not SUPERADMIN)
    const operator = { id: mockAdminId, role: ROLES.ADMIN };

    // Stub User.findById
    const originalFindById = User.findById;
    (User as any).findById = () => ({
      id: mockTargetUserId,
      _id: new mongoose.Types.ObjectId(mockTargetUserId),
      role: ROLES.MEMBER,
      name: "Test User",
      email: "test@example.com",
    });

    try {
      await assert.rejects(
        () => service.changeUserRole(operator, mockTargetUserId, ROLES.ADMIN),
        {
          name: "ApiError",
          message: "Access denied: Only a Superadmin can mutate administrative roles.",
          statusCode: 403,
        },
      );
    } finally {
      User.findById = originalFindById;
    }
  });

  it("Law 3: should reject demoting the last remaining active Superadmin", async () => {
    const operator = { id: mockSuperadminId, role: ROLES.SUPERADMIN };

    // Stub target user as superadmin
    const originalFindById = User.findById;
    const originalCountDocuments = User.countDocuments;

    (User as any).findById = () => ({
      id: mockTargetUserId,
      _id: new mongoose.Types.ObjectId(mockTargetUserId),
      role: ROLES.SUPERADMIN,
      name: "Root Admin",
      email: "root@example.com",
    });

    // Only 1 active superadmin remaining
    (User as any).countDocuments = async () => 1;

    try {
      await assert.rejects(
        () => service.changeUserRole(operator, mockTargetUserId, ROLES.ADMIN),
        {
          name: "ApiError",
          message: "Operation rejected: Cannot demote the last remaining active Superadmin account.",
          statusCode: 400,
        },
      );
    } finally {
      User.findById = originalFindById;
      User.countDocuments = originalCountDocuments;
    }
  });

  it("Law 3: should reject deactivating the last remaining active Superadmin", async () => {
    const operator = { id: mockSuperadminId, role: ROLES.SUPERADMIN };
    const otherTargetId = new mongoose.Types.ObjectId().toString();

    const originalFindById = User.findById;
    const originalCountDocuments = User.countDocuments;

    (User as any).findById = () => ({
      id: otherTargetId,
      _id: new mongoose.Types.ObjectId(otherTargetId),
      role: ROLES.SUPERADMIN,
      name: "Another Root",
      email: "root2@example.com",
    });

    (User as any).countDocuments = async () => 1;

    try {
      await assert.rejects(
        () => service.toggleUserStatus(operator, otherTargetId, false),
        {
          name: "ApiError",
          message: "Operation rejected: Cannot deactivate the last remaining active Superadmin.",
          statusCode: 400,
        },
      );
    } finally {
      User.findById = originalFindById;
      User.countDocuments = originalCountDocuments;
    }
  });

  it("Double Confirmation: should reject account purge if confirmation email does not match", async () => {
    const operator = { id: mockSuperadminId, role: ROLES.SUPERADMIN };

    const originalFindById = User.findById;
    (User as any).findById = () => ({
      id: mockTargetUserId,
      _id: new mongoose.Types.ObjectId(mockTargetUserId),
      role: ROLES.MEMBER,
      name: "User To Purge",
      email: "victim@example.com",
    });

    try {
      await assert.rejects(
        () => service.purgeUser(operator, mockTargetUserId, "wrong-email@example.com"),
        {
          name: "ApiError",
          message: "Confirmation email does not match the target account email.",
          statusCode: 400,
        },
      );
    } finally {
      User.findById = originalFindById;
    }
  });

  it("Law 4: should invalidate all active sessions when a user's role is modified", async () => {
    const operator = { id: mockSuperadminId, role: ROLES.SUPERADMIN };
    let sessionsRevoked = false;
    let userSaved = false;

    const originalFindById = User.findById;
    const originalUpdateMany = Session.updateMany;

    (User as any).findById = () => ({
      id: mockTargetUserId,
      _id: new mongoose.Types.ObjectId(mockTargetUserId),
      role: ROLES.ADMIN,
      name: "Admin User",
      email: "admin@example.com",
      save: async () => {
        userSaved = true;
      },
    });

    (Session as any).updateMany = async (filter: any, update: any) => {
      assert.equal(filter.isRevoked, false);
      assert.equal(update.$set.isRevoked, true);
      assert.ok(update.$set.revokedAt instanceof Date);
      sessionsRevoked = true;
      return { modifiedCount: 3 };
    };

    try {
      const result = await service.changeUserRole(operator, mockTargetUserId, ROLES.MEMBER);
      assert.equal(result.role, ROLES.MEMBER);
      assert.ok(userSaved, "User model should be persisted with the new role");
      assert.ok(sessionsRevoked, "Session.updateMany should be executed to revoke tokens");
    } finally {
      User.findById = originalFindById;
      Session.updateMany = originalUpdateMany;
    }
  });

  it("Self-Protection Guard: operator cannot purge their own account", async () => {
    const operator = { id: mockSuperadminId, role: ROLES.SUPERADMIN };

    const originalFindById = User.findById;
    (User as any).findById = () => ({
      id: mockSuperadminId,
      _id: new mongoose.Types.ObjectId(mockSuperadminId),
      role: ROLES.SUPERADMIN,
      name: "Me",
      email: "me@example.com",
    });

    try {
      await assert.rejects(
        () => service.purgeUser(operator, mockSuperadminId, "me@example.com"),
        {
          name: "ApiError",
          message: "You cannot purge your own logged-in account.",
          statusCode: 400,
        },
      );
    } finally {
      User.findById = originalFindById;
    }
  });

  it("HTTP Route Defense: unauthenticated requests to /api/superadmin are rejected", async () => {
    const { default: app } = await import("../../../app.js");
    const server = app.listen(0);
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;

    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/superadmin/users`);
      assert.equal(res.status, 401, "Should reject unauthenticated calls with 401");
      const body = (await res.json()) as { message?: string };
      assert.ok(body.message?.includes("Authentication required") || body.message?.includes("token"));
    } finally {
      server.close();
    }
  });
});
