export type RentalType = "Daily" | "Weekly" | "Monthly";

export type EquipmentCondition = "New" | "Like new" | "Good" | "Fair";

export type EquipmentOwner = {
  id: string;
  name: string;
  email: string;
};

export type NewEquipment = {
  name: string;
  description: string;
  category: string;
  location: string;
  price: number;
  rentalType: RentalType;
  quantity: number;
  condition: EquipmentCondition;
  brand: string;
  model: string;
  image: string;
  terms: string;
  owner: EquipmentOwner;
};

export type PostEquipmentResult = {
  success: boolean;
  message: string;
  data?: {
    insertedId: string;
  };
  details?: unknown;
};

export type EquipmentStatus = "Pending" | "Approved" | "Rejected";

// An equipment document as it comes back from the API.
export type Equipment = NewEquipment & {
  _id: string;
  status: EquipmentStatus;
  createdAt: string;
};

export type GetEquipmentsResult = {
  success: boolean;
  message: string;
  data?: Equipment[] | null;
};

export type GetEquipmentResult = {
  success: boolean;
  message: string;
  data?: Equipment | null;
};

// The detail fields the owner can change in the edit form.
// Image, owner and status are intentionally not editable here.
export type EquipmentDetailsInput = {
  name: string;
  description: string;
  category: string;
  location: string;
  price: number;
  rentalType: RentalType;
  quantity: number;
  condition: EquipmentCondition;
  brand: string;
  model: string;
  terms: string;
};

export type UpdateEquipmentResult = {
  success: boolean;
  message: string;
  data?: Equipment | null;
};

export type DeleteEquipmentResult = {
  success: boolean;
  message: string;
};
