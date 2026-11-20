/**
 * System Roles definition
 */
export const ROLES = {
  SUPERADMIN: "superadmin",
  ADMIN: "admin",
  MEMBER: "member",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/**
 * Granular atomic permissions definition
 */
export const PERMISSIONS = {
  // Superadmin Exclusive (Platform Governance)
  ROLES_MANAGE: "roles:manage",
  USERS_PURGE: "users:purge",
  SYSTEM_TELEMETRY: "system:telemetry",

  // User Management
  USERS_READ: "users:read",
  USERS_WRITE: "users:write",
  USERS_DELETE: "users:delete",

  // Session & Audit Management
  SESSIONS_READ_OWN: "sessions:read:own",
  SESSIONS_READ_ANY: "sessions:read:any",
  SESSIONS_REVOKE_OWN: "sessions:revoke:own",
  SESSIONS_REVOKE_ANY: "sessions:revoke:any",

  // System & Health
  SYSTEM_METRICS: "system:metrics",

  // Media & Asset Management
  MEDIA_UPLOAD: "media:upload",
  MEDIA_DELETE: "media:delete",

  // Travel Content & Catalog Management
  TRAVEL_CONTENT_MANAGE: "travel:content:manage",
  BOOKINGS_READ_ANY: "bookings:read:any",
  BOOKINGS_MANAGE_ANY: "bookings:manage:any",
  INQUIRIES_MANAGE: "inquiries:manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * Role to Permissions Matrix (Immutable Single Source of Truth)
 */
export const ROLE_PERMISSIONS: Readonly<Record<Role, readonly Permission[]>> = {
  [ROLES.SUPERADMIN]: [
    PERMISSIONS.ROLES_MANAGE,
    PERMISSIONS.USERS_PURGE,
    PERMISSIONS.SYSTEM_TELEMETRY,
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_WRITE,
    PERMISSIONS.USERS_DELETE,
    PERMISSIONS.SESSIONS_READ_OWN,
    PERMISSIONS.SESSIONS_READ_ANY,
    PERMISSIONS.SESSIONS_REVOKE_OWN,
    PERMISSIONS.SESSIONS_REVOKE_ANY,
    PERMISSIONS.SYSTEM_METRICS,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_DELETE,
    PERMISSIONS.TRAVEL_CONTENT_MANAGE,
    PERMISSIONS.BOOKINGS_READ_ANY,
    PERMISSIONS.BOOKINGS_MANAGE_ANY,
    PERMISSIONS.INQUIRIES_MANAGE,
  ],
  [ROLES.ADMIN]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_WRITE,
    PERMISSIONS.USERS_DELETE,
    PERMISSIONS.SESSIONS_READ_OWN,
    PERMISSIONS.SESSIONS_READ_ANY,
    PERMISSIONS.SESSIONS_REVOKE_OWN,
    PERMISSIONS.SESSIONS_REVOKE_ANY,
    PERMISSIONS.SYSTEM_METRICS,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_DELETE,
    PERMISSIONS.TRAVEL_CONTENT_MANAGE,
    PERMISSIONS.BOOKINGS_READ_ANY,
    PERMISSIONS.BOOKINGS_MANAGE_ANY,
    PERMISSIONS.INQUIRIES_MANAGE,
  ],
  [ROLES.MEMBER]: [
    PERMISSIONS.SESSIONS_READ_OWN,
    PERMISSIONS.SESSIONS_REVOKE_OWN,
    PERMISSIONS.MEDIA_UPLOAD,
  ],
} as const;

/**
 * Pure authorization check utilities
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions ? permissions.includes(permission) : false;
}

export function hasAnyPermission(role: Role, permissions: readonly Permission[]): boolean {
  const rolePermissions = ROLE_PERMISSIONS[role];
  if (!rolePermissions) return false;
  return permissions.some((permission) => rolePermissions.includes(permission));
}

export function hasAllPermissions(role: Role, permissions: readonly Permission[]): boolean {
  const rolePermissions = ROLE_PERMISSIONS[role];
  if (!rolePermissions) return false;
  return permissions.every((permission) => rolePermissions.includes(permission));
}

/**
 * Standard User entity representation.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  avatarUrl?: string;
  isEmailVerified: boolean;
  createdAt?: string;
}

/**
 * Access token payload structure
 */
export interface AccessTokenPayload {
  sub: string;
  sessionId: string;
  role: Role;
  isActive: boolean;
}

/**
 * Active Device Session entity.
 */
export interface Session {
  id: string;
  ip: string;
  userAgent: string;
  createdAt: string;
  lastActiveAt: string;
  isCurrent: boolean;
}

/**
 * Linked Third-Party OAuth Provider (Google, GitHub).
 */
export interface OAuthAccount {
  provider: "google" | "github";
  email: string;
  connectedAt: string;
}

/**
 * Payload returned upon successful authentication (login, register, oauth).
 */
export interface AuthResponseData {
  accessToken: string;
  user: User;
}

/**
 * Response payload when listing active device sessions.
 */
export interface SessionsResponseData {
  sessions: Session[];
}

/**
 * Response payload when listing connected OAuth providers.
 */
export interface ConnectedAccountsResponseData {
  accounts: OAuthAccount[];
}

/**
 * Platform Telemetry stats for Superadmin control plane.
 */
export interface PlatformTelemetryData {
  users: {
    total: number;
    superadmins: number;
    admins: number;
    members: number;
    active: number;
    inactive: number;
  };
  sessions: {
    active: number;
  };
  system: {
    uptimeSeconds: number;
    memoryRssMB: number;
    memoryHeapUsedMB: number;
    memoryHeapTotalMB: number;
    nodeVersion: string;
    platform: string;
  };
}
