"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Organization } from "@/types/auth"

export default function SettingsPage() {
  const { org, token } = useAuth()
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [orgName, setOrgName] = useState("")

  useEffect(() => {
    if (token) {
      fetchCurrentOrg()
    }
  }, [token])

  useEffect(() => {
    if (currentOrg) {
      setOrgName(currentOrg.name)
    }
  }, [currentOrg])

  const fetchCurrentOrg = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<Organization>("/orgs/me")
      if (response.data) {
        setCurrentOrg(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch organization:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      // TODO: Implement update organization endpoint
      // const response = await apiClient.patch(`/orgs/${currentOrg?.id}`, {
      //   name: orgName,
      // })
      alert("Organization update endpoint not yet implemented")
    } catch (error) {
      console.error("Failed to update organization:", error)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your organization settings and preferences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organization Details</CardTitle>
          <CardDescription>
            Update your organization name and information.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="org-name">Organization Name</Label>
            <Input
              id="org-name"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization name"
            />
          </div>
          <div className="space-y-2">
            <Label>Organization ID</Label>
            <Input value={currentOrg?.id || ""} disabled />
          </div>
          <div className="space-y-2">
            <Label>Billing Plan</Label>
            <Input value={currentOrg?.billing_plan || ""} disabled />
          </div>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Danger Zone</CardTitle>
          <CardDescription>
            Irreversible and destructive actions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" disabled>
            Delete Organization
          </Button>
          <p className="mt-2 text-sm text-muted-foreground">
            This action cannot be undone. This will permanently delete your
            organization and all associated data.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

