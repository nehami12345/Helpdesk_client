export type UserRole = 'customer' | 'agent' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface CreateUserAdmin {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}
