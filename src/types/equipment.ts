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
