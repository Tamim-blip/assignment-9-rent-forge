import type { Equipment, GetEquipmentsResult } from "@/types/equipment";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

/**
 * Loads one owner's equipment from the Express API, newest first.
 * Throws a readable error so the page can show it to the user.
 */
export async function getOwnerEquipments(
  ownerId: string
): Promise<Equipment[]> {
  const res = await fetch(
    `${BASE_URL}/api/equipment?ownerId=${encodeURIComponent(ownerId)}`
  );

  const result = (await res.json()) as GetEquipmentsResult;

  if (!res.ok || !result.success) {
    throw new Error(result.message || "Could not load your equipment.");
  }

  return result.data ?? [];
}
