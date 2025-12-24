"use client"

import { use, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Sparkles, Loader2 } from "lucide-react"
import type { CreateProjectRequest, CreateProjectResponse, JobStatusResponse } from "@/types/ai"

export default function NewProjectPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = use(params)
  const router = useRouter()
  const { token } = useAuth()
  const [goal, setGoal] = useState("")
  const [sourceURL, setSourceURL] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [jobId, setJobId] = useState<string | null>(null)
  const [jobStatus, setJobStatus] = useState<string>("")
  const [error, setError] = useState("")

  const handleCreate = async () => {
    if (!goal.trim()) {
      setError("Goal is required")
      return
    }

    setIsCreating(true)
    setError("")

    try {
      const response = await apiClient.post<CreateProjectResponse>("/ai/create-project", {
        goal: goal.trim(),
        source_url: sourceURL.trim() || undefined,
      } as CreateProjectRequest)

      if (response.data) {
        setJobId(response.data.job_id)
        pollJobStatus(response.data.job_id)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project")
      setIsCreating(false)
    }
  }

  const pollJobStatus = async (id: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await apiClient.get<JobStatusResponse>(`/ai/jobs/${id}`)
        if (response.data) {
          const status = response.data.job.status
          setJobStatus(status)

          if (status === "completed") {
            clearInterval(pollInterval)
            setIsCreating(false)
            // Redirect to the created project
            const projectId = response.data.job.output?.project_id
            if (projectId && typeof projectId === "string") {
              router.push(`/${orgId}/projects/${projectId}`)
            } else {
              setError("Project created but ID not found")
            }
          } else if (status === "failed") {
            clearInterval(pollInterval)
            setIsCreating(false)
            setError(response.data.job.error || "Job failed")
          }
        }
      } catch (err) {
        clearInterval(pollInterval)
        setIsCreating(false)
        setError("Failed to check job status")
      }
    }, 2000) // Poll every 2 seconds

    // Cleanup on unmount
    return () => clearInterval(pollInterval)
  }

  if (jobId) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-2">Generating your project...</h2>
            <p className="text-muted-foreground text-center mb-4">
              Our AI is creating a customized research project for you.
            </p>
            <div className="text-sm text-muted-foreground">
              Status: <span className="capitalize">{jobStatus || "processing"}</span>
            </div>
            {error && (
              <div className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create Project with AI</h1>
        <p className="text-muted-foreground">
          Describe your research goal and let AI generate a complete survey project for you.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Project Generator
          </CardTitle>
          <CardDescription>
            Enter your research goal and optionally provide a source URL for context.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="goal">Research Goal *</Label>
            <Textarea
              id="goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Survey about employee satisfaction and remote work challenges"
              rows={4}
              disabled={isCreating}
            />
            <p className="text-xs text-muted-foreground">
              Describe what you want to research or learn about.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="source_url">Source URL (Optional)</Label>
            <Input
              id="source_url"
              type="url"
              value={sourceURL}
              onChange={(e) => setSourceURL(e.target.value)}
              placeholder="https://example.com/article"
              disabled={isCreating}
            />
            <p className="text-xs text-muted-foreground">
              Provide a URL for additional context (e.g., research paper, article).
            </p>
          </div>

          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => router.back()}
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={isCreating || !goal.trim()}>
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Project
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How it works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. Enter your research goal or question</p>
          <p>2. AI analyzes your goal and generates a complete project</p>
          <p>3. A survey with relevant questions is automatically created</p>
          <p>4. Review and customize the generated content</p>
        </CardContent>
      </Card>
    </div>
  )
}

