import type {
  DeleteEquipmentResult,
  Equipment,
  EquipmentDetailsInput,
  EquipmentStatus,
  NewEquipment,
  PostEquipmentResult,
  UpdateEquipmentResult,
} from "@/types/equipment";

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


export async function updateEquipment(
  id: string,
  ownerId: string,
  data: EquipmentDetailsInput
): Promise<Equipment> {
  const res = await fetch(`${BASE_URL}/api/equipment/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ...data, ownerId }),
  });

  const result = (await res.json()) as UpdateEquipmentResult;

  if (!res.ok || !result.success || !result.data) {
    throw new Error(result.message || "Could not update the equipment.");
  }

  return result.data;
}

/**
 * Deletes one of the owner's listings.
 * The ownerId is checked on the server so only the owner can delete it.
 */export async function deleteEquipment(
  id: string,
  ownerId: string
): Promise<void> {
  const res = await fetch(
    `${BASE_URL}/api/equipment/${id}?ownerId=${encodeURIComponent(ownerId)}`,
    {
      method: "DELETE",
    }
  );

  const result = (await res.json()) as DeleteEquipmentResult;

  if (!res.ok || !result.success) {
    throw new Error(result.message || "Could not delete the equipment.");
  }
}

/**
 * Admin action: sets a listing's approval status.
 * Only the status field is sent; the server validates the value.
 */
export async function updateEquipmentStatus(
  id: string,
  status: EquipmentStatus
): Promise<Equipment> {
  const res = await fetch(`${BASE_URL}/api/equipment/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  const result = (await res.json()) as UpdateEquipmentResult;

  if (!res.ok || !result.success || !result.data) {
    throw new Error(result.message || "Could not update the status.");
  }

  return result.data;
}
