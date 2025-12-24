"use client"

import { use, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyMedia,
  EmptyContent,
} from "@/components/ui/empty"
import Link from "next/link"
import { Plus, FileText, Settings, BarChart3, Calendar, ArrowRight, Sparkles } from "lucide-react"
import type { Project } from "@/types/project"
import type { Experience } from "@/types/experience"

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string }>
}) {
  const { orgId, projectId } = use(params)
  const { token } = useAuth()
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetchProject()
      fetchExperiences()
    }
  }, [token, projectId])

  const fetchProject = async () => {
    try {
      const response = await apiClient.get<Project>(`/projects/${projectId}`)
      if (response.data) {
        setProject(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch project:", error)
    }
  }

  const fetchExperiences = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<Experience[]>(
        `/projects/${projectId}/experiences`
      )
      if (response.data) {
        setExperiences(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch experiences:", error)
    } finally {
      setIsLoading(false)
    }
  }


  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-6 w-96" />
        <Separator />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <Empty>
        <EmptyMedia>
          <FileText className="h-12 w-12 text-muted-foreground" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>Project not found</EmptyTitle>
          <EmptyDescription>
            The project you're looking for doesn't exist or you don't have access to it.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={() => router.push(`/${orgId}/projects`)}>
            Back to Projects
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${orgId}/dashboard`}>Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${orgId}/projects`}>Projects</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{project.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Project Header */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-bold tracking-tight">{project.name}</h1>
              <Badge variant="secondary" className="capitalize">
                {project.status}
              </Badge>
            </div>
            <p className="text-lg text-muted-foreground">
              {project.goal_description || "No description"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push(`/${orgId}/projects/${projectId}/analytics`)}
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              Analytics
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      {/* Experiences Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Experiences</h2>
          <p className="text-sm text-muted-foreground">
            {experiences.length === 0
              ? "Create surveys, forms, interviews, or polls"
              : `${experiences.length} experience${experiences.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Button asChild>
          <Link href={`/${orgId}/projects/${projectId}/experiences/new`}>
            <Plus className="mr-2 h-4 w-4" />
            New Experience
          </Link>
        </Button>
      </div>

      {experiences.length === 0 ? (
        <Empty>
          <EmptyMedia>
            <FileText className="h-12 w-12 text-muted-foreground" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No experiences yet</EmptyTitle>
            <EmptyDescription>
              Create your first survey, form, interview, or poll to start collecting responses.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/new`}>
                <Plus className="mr-2 h-4 w-4" />
                Create Experience
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/new`}>
                <Sparkles className="mr-2 h-4 w-4" />
                AI Generate
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {experiences.map((experience) => (
            <Card
              key={experience.id}
              className="group cursor-pointer hover:shadow-lg hover:border-primary/20 transition-all"
              onClick={() =>
                router.push(
                  `/${orgId}/projects/${projectId}/experiences/${experience.id}`
                )
              }
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="group-hover:text-primary transition-colors capitalize">
                    {experience.type}
                  </CardTitle>
                  <Badge variant={experience.is_conversational ? "default" : "secondary"}>
                    {experience.is_conversational ? "Conversational" : "Standard"}
                  </Badge>
                </div>
                {experience.short_code && (
                  <CardDescription className="font-mono text-xs">
                    Code: {experience.short_code}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(experience.created_at).toLocaleDateString()}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

