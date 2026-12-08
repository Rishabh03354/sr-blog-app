import type { AuthResponse, User } from "../types";
import { apiRequest } from "./client";

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export function signupUser(payload: SignupPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: payload,
  });
}

export function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export function fetchCurrentUser(): Promise<{ user: User }> {
  return apiRequest<{ user: User }>("/api/auth/me", {
    method: "GET",
    auth: true,
  });
}

