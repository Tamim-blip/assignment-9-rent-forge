import type {
  Equipment,
  GetEquipmentResult,
  GetEquipmentsResult,
} from "@/types/equipment";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

/**
 * Loads approved equipment for the public marketplace.
 * The page builds the query string; this helper only makes the request.
 */
export async function getPublicEquipments(query: string): Promise<Equipment[]> {
  const suffix = query ? `?${query}` : "";

  const res = await fetch(`${BASE_URL}/api/equipment/public${suffix}`, {
    // The marketplace should always show the latest approved listings.
    cache: "no-store",
  });

  const result = (await res.json()) as GetEquipmentsResult;

  if (!res.ok || !result.success) {
    throw new Error(result.message || "Could not load the equipment.");
  }

  return result.data ?? [];
}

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

/**
 * Loads every listing for the admin table, newest first.
 * The Express route returns all listings when no ownerId is sent.
 */
export async function getAllEquipments(): Promise<Equipment[]> {
  const res = await fetch(`${BASE_URL}/api/equipment`);

  const result = (await res.json()) as GetEquipmentsResult;

  if (!res.ok || !result.success) {
    throw new Error(result.message || "Could not load the equipment.");
  }

  return result.data ?? [];
}

/**
 * Loads one listing for its owner.
 * The ownerId is checked on the server so owners only see their own items.
 */
export async function getEquipmentDetails(
  id: string,
  ownerId: string
): Promise<Equipment> {
  const res = await fetch(
    `${BASE_URL}/api/equipment/${id}?ownerId=${encodeURIComponent(ownerId)}`
  );

  const result = (await res.json()) as GetEquipmentResult;

  if (!res.ok || !result.success || !result.data) {
    throw new Error(result.message || "Could not load the equipment.");
  }

  return result.data;
}
