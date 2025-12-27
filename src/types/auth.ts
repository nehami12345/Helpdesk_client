// import type { User } from './user';

// export interface AuthRequest {
//   email: string;
//   password: string;
// }

// export interface AuthResponse {
//   token: string;
//   user: User;
// }

// export interface RegisterRequest {
//   name: string;
//   email: string;
//   password: string;
// }

//
// src/types/auth.ts
export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: 'customer' | 'agent' | 'admin';
    created_at: string;
  };
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}