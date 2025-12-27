import type { AuthResponse } from "../types/auth";
import api from "./api";

export const register = async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', {
        name,
        email,
        password
    });
    return response.data;
};
export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await api.post('/auth/login', {
    email,
    password
  });
  return response.data;
};