import type { AdminUser, GetUsersResult } from "@/types/user";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

/**
 * Loads every registered user for the admin table, newest first.
 * Throws a readable error so the page can show it to the user.
 */
export async function getAllUsers(): Promise<AdminUser[]> {
  const res = await fetch(`${BASE_URL}/api/users`);

  const result = (await res.json()) as GetUsersResult;

  if (!res.ok || !result.success) {
    throw new Error(result.message || "Could not load the users.");
  }

  return result.data ?? [];
}
