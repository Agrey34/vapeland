import { cache } from "react";
import { db } from "@/modules/shared/db";
import type { Role } from "@/modules/shared/rbac";
import { hashPassword } from "@/modules/shared/auth";
import type { AdminUser } from "../types";

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  active: true,
  createdAt: true,
  updatedAt: true,
};

export interface GetAdminUsersParams {
  page?: number;
  limit?: number;
}

export const getAdminUsers = cache(async function getAdminUsers(
  params: GetAdminUsersParams = {}
): Promise<{ users: AdminUser[]; total: number; page: number; totalPages: number }> {
  const { page = 1, limit = 20 } = params;

  const [users, total] = await Promise.all([
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      select: USER_SELECT,
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.user.count(),
  ]);

  return {
    users: users as unknown as AdminUser[],
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
});

export const getAdminUserById = cache(async function getAdminUserById(id: string): Promise<AdminUser> {
  const user = await db.user.findUnique({
    where: { id },
    select: USER_SELECT,
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user as unknown as AdminUser;
});

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: string;
}

export async function createUser(data: CreateUserData): Promise<AdminUser> {
  if (!data.name || !data.email || !data.password || !data.role) {
    throw new Error("name, email, password, and role are required");
  }

  const validRoles: Role[] = ["super_admin", "admin", "editor", "viewer"];
  if (!validRoles.includes(data.role as Role)) {
    throw new Error("Invalid role. Must be one of: super_admin, admin, editor, viewer");
  }

  const existing = await db.user.findUnique({
    where: { email: data.email.toLowerCase() },
  });
  if (existing) {
    throw new Error("A user with this email already exists");
  }

  const hashedPassword = hashPassword(data.password);
  const user = await db.user.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      password: hashedPassword,
      role: data.role,
      active: true,
    },
    select: USER_SELECT,
  });

  return user as unknown as AdminUser;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  role?: string;
  active?: boolean;
}

export async function updateUser(
  id: string,
  data: UpdateUserData,
  currentUserId: string
): Promise<AdminUser> {
  const existing = await db.user.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("User not found");
  }

  const isSelf = currentUserId === id;

  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email.toLowerCase();

  if (data.role !== undefined) {
    if (isSelf) {
      throw new Error("You cannot change your own role");
    }
    const validRoles: Role[] = ["super_admin", "admin", "editor", "viewer"];
    if (!validRoles.includes(data.role as Role)) {
      throw new Error("Invalid role. Must be one of: super_admin, admin, editor, viewer");
    }
    updateData.role = data.role;
  }

  if (data.active !== undefined) {
    if (isSelf) {
      throw new Error("You cannot deactivate your own account");
    }
    updateData.active = data.active;
  }

  const user = await db.user.update({
    where: { id },
    data: updateData,
    select: USER_SELECT,
  });

  return user as unknown as AdminUser;
}

export async function deleteUser(id: string, currentUserId: string): Promise<void> {
  if (currentUserId === id) {
    throw new Error("You cannot delete your own account");
  }

  // Wrap token invalidation, existence check, and user deletion
  // in a single transaction to prevent an intermediate state
  // where the token is cleared but the user record remains.
  await db.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({ where: { id } });
    if (!existing) {
      throw new Error("User not found");
    }

    // Clear token to invalidate any active session, then delete
    await tx.user.update({
      where: { id },
      data: { token: null },
    });
    await tx.user.delete({ where: { id } });
  }, {
    maxWait: 5000,
    timeout: 10000,
  });
}