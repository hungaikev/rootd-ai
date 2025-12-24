export interface User {
  id: string
  email: string
  created_at: string
  updated_at: string
}

export interface Organization {
  id: string
  name: string
  billing_plan: string
  settings: Record<string, any>
  created_at: string
  updated_at: string
}

export interface AuthResponse {
  token: string
  user: User
  org: Organization
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  org_name: string
}

