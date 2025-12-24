"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api"
import type { AuthResponse, User, Organization } from "@/types/auth"

interface AuthContextType {
  user: User | null
  org: Organization | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, orgName: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [org, setOrg] = useState<Organization | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check for stored token on mount
    const storedToken = localStorage.getItem("auth_token")
    if (storedToken) {
      setToken(storedToken)
      fetchUserData(storedToken)
    } else {
      setIsLoading(false)
    }
  }, [])

  const fetchUserData = async (token: string) => {
    try {
      apiClient.setToken(token)
      // Try to get user from localStorage first
      const storedUser = localStorage.getItem("auth_user")
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser))
        } catch {
          // If parsing fails, continue to fetch from API
        }
      }
      
      // Fetch current organization
      const orgResponse = await apiClient.get<Organization>("/orgs/me")
      if (orgResponse.data) {
        setOrg(orgResponse.data)
        // If user wasn't loaded from localStorage, create minimal user
        if (!storedUser) {
          setUser({
            id: orgResponse.data.id, // Temporary: using org ID as user ID
            email: "", // Will be empty until we have /auth/me endpoint
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
        }
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error)
      // If token is invalid, clear it
      localStorage.removeItem("auth_token")
      localStorage.removeItem("auth_user")
      setToken(null)
      setUser(null)
      setOrg(null)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    const response = await apiClient.post<AuthResponse>("/auth/login", {
      email,
      password,
    })

    if (response.error) {
      throw new Error(response.error.message)
    }

    if (response.data) {
      const token = response.data.token
      apiClient.setToken(token)
      localStorage.setItem("auth_token", token)
      localStorage.setItem("auth_user", JSON.stringify(response.data.user))
      setToken(token)
      setUser(response.data.user)
      setOrg(response.data.org)
      setIsLoading(false)
      router.push(`/${response.data.org.id}/dashboard`)
    }
  }

  const register = async (email: string, password: string, orgName: string) => {
    const response = await apiClient.post<AuthResponse>("/auth/register", {
      email,
      password,
      org_name: orgName,
    })

    if (response.error) {
      throw new Error(response.error.message)
    }

    if (response.data) {
      const token = response.data.token
      apiClient.setToken(token)
      localStorage.setItem("auth_token", token)
      localStorage.setItem("auth_user", JSON.stringify(response.data.user))
      setToken(token)
      setUser(response.data.user)
      setOrg(response.data.org)
      setIsLoading(false)
      router.push(`/${response.data.org.id}/dashboard`)
    }
  }

  const logout = () => {
    apiClient.setToken("")
    localStorage.removeItem("auth_token")
    localStorage.removeItem("auth_user")
    setToken(null)
    setUser(null)
    setOrg(null)
    router.push("/login")
  }

  return (
    <AuthContext.Provider
      value={{ user, org, token, login, register, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

