export interface AuthUser {
  email: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
}