"use client"

import { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Save, Loader2 } from "lucide-react"
import { EXPERIENCE_TYPE_INFO } from "@/lib/experience-types"
import type { ExperienceType, CreateExperienceRequest } from "@/types/experience"
import { Badge } from "@/components/ui/badge"

export default function NewExperienceTypePage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; type: ExperienceType }>
}) {
  const { orgId, projectId, type } = use(params)
  const router = useRouter()
  const { token } = useAuth()
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState("")

  const typeInfo = EXPERIENCE_TYPE_INFO[type] || {
    label: type,
    description: "Create a new experience",
    useCases: [],
    icon: "📋",
    fields: [],
  }

  // Form state
  const [isConversational, setIsConversational] = useState(
    typeInfo.fields.find((f) => f.name === "is_conversational")?.required || false
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    setIsCreating(true)

    try {
      const request: CreateExperienceRequest = {
        type,
        is_conversational: isConversational,
      }

      const response = await apiClient.post<any>(
        `/projects/${projectId}/experiences`,
        request
      )

      if (response.data) {
        router.push(
          `/${orgId}/projects/${projectId}/experiences/${response.data.id}`
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create experience")
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/new`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Type Selection
              </Link>
            </Button>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">{typeInfo.icon}</span>
            <div>
              <h1 className="text-3xl font-bold">Create {typeInfo.label}</h1>
              <Badge variant="outline" className="mt-1">{type}</Badge>
            </div>
          </div>
          <p className="text-muted-foreground">{typeInfo.description}</p>
        </div>
      </div>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>
              Configure your {typeInfo.label.toLowerCase()} experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {typeInfo.fields.map((field) => {
              if (field.name === "is_conversational") {
                return (
                  <div key={field.name} className="flex items-start space-x-3">
                    <Checkbox
                      id={field.name}
                      checked={isConversational}
                      onCheckedChange={(checked) =>
                        setIsConversational(checked === true)
                      }
                      disabled={field.required}
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor={field.name}
                        className="cursor-pointer font-medium"
                      >
                        {field.label}
                        {field.required && (
                          <span className="text-destructive ml-1">*</span>
                        )}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {field.description}
                      </p>
                      {field.required && (
                        <p className="text-xs text-muted-foreground mt-1">
                          This option is required for {typeInfo.label.toLowerCase()}s
                        </p>
                      )}
                    </div>
                  </div>
                )
              }
              return null
            })}

            {typeInfo.fields.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No additional configuration required. Click "Create Experience" to
                proceed.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Use Cases Info */}
        {typeInfo.useCases && typeInfo.useCases.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Common Use Cases</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                {typeInfo.useCases.map((useCase, idx) => (
                  <li key={idx}>{useCase}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              router.push(`/${orgId}/projects/${projectId}/experiences/new`)
            }
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isCreating}>
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Create Experience
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

