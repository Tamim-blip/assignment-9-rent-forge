import type {
  AdminUser,
  UpdateUserRoleResult,
  UserRole,
} from "@/types/user";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

/**
 * Admin action: changes a user's role.
 * Only the role is sent; the server validates the value.
 */
export async function updateUserRole(
  id: string,
  role: UserRole
): Promise<AdminUser> {
  const res = await fetch(`${BASE_URL}/api/users/${id}/role`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ role }),
  });

  const result = (await res.json()) as UpdateUserRoleResult;

  if (!res.ok || !result.success || !result.data) {
    throw new Error(result.message || "Could not update the role.");
  }

  return result.data;
}
