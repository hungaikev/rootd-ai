"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronDown } from "lucide-react"
import type { Organization } from "@/types/auth"

export function OrgSwitcher() {
  const { org, token } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (token) {
      fetchOrganizations()
    }
  }, [token])

  const fetchOrganizations = async () => {
    try {
      const response = await apiClient.get<Organization[]>("/orgs")
      if (response.data) {
        setOrganizations(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch organizations:", error)
    }
  }

  const switchOrg = async (newOrgId: string) => {
    if (newOrgId === org?.id) return

    setIsLoading(true)
    try {
      const response = await apiClient.post<{ token: string }>("/orgs/switch", {
        org_id: newOrgId,
      })

      if (response.data) {
        apiClient.setToken(response.data.token)
        // Update the path with new org ID
        const newPath = pathname?.replace(/\/[^/]+/, `/${newOrgId}`) || `/${newOrgId}/dashboard`
        router.push(newPath)
        router.refresh()
      }
    } catch (error) {
      console.error("Failed to switch organization:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!org) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full justify-between" disabled={isLoading}>
          <span className="truncate">{org.name}</span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[200px]">
        <DropdownMenuLabel>Switch Organization</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {organizations.map((o) => (
          <DropdownMenuItem
            key={o.id}
            onClick={() => switchOrg(o.id)}
            className={o.id === org.id ? "bg-accent" : ""}
          >
            {o.name}
            {o.id === org.id && " ✓"}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

