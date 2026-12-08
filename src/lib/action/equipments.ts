import type { NewEquipment, PostEquipmentResult } from "@/types/equipment";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

/**
 * Sends a new equipment listing to the Express API.
 * Throws a readable error so the form can show it to the user.
 */
export async function createEquipment(
  data: NewEquipment
): Promise<PostEquipmentResult> {
  const res = await fetch(`${BASE_URL}/api/equipment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = (await res.json()) as PostEquipmentResult;

  if (!res.ok || !result.success) {
    throw new Error(result.message || "Could not save the equipment.");
  }

  return result;
}
