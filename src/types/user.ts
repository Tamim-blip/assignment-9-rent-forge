// A role value as stored by Better Auth. "customar" is intentional.
export type UserRole = "customar" | "owner" | "admin";

// A user document as it comes back from the admin API.
export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
};

export type GetUsersResult = {
  success: boolean;
  message: string;
  data?: AdminUser[] | null;
};

export type UpdateUserRoleResult = {
  success: boolean;
  message: string;
  data?: AdminUser | null;
};
