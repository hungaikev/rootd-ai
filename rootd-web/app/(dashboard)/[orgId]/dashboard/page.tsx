"use client"

import { use, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { FolderOpen, MessageSquare, Building2, Sparkles, ArrowRight, CheckCircle2, Zap, Share2 } from "lucide-react"
import Link from "next/link"
import type { Project } from "@/types/project"

export default function DashboardPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = use(params)
  const { user, org, token } = useAuth()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalResponses: 0,
    activeProjects: 0,
  })

  useEffect(() => {
    if (token) {
      fetchProjects()
    }
  }, [token])

  const fetchProjects = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<Project[]>("/projects")
      if (response.data) {
        setProjects(response.data)
        setStats({
          totalProjects: response.data.length,
          totalResponses: 0, // TODO: Fetch from API
          activeProjects: response.data.filter((p) => p.status === "active").length,
        })
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-4 @container/main">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}!</h1>
        <p className="text-muted-foreground">
          Get started by creating your first research project or explore your existing work.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 @3xl:grid-cols-2 @5xl:grid-cols-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4 rounded" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                <FolderOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalProjects}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.activeProjects} active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalResponses}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Collected responses
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Organization</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold">{org?.name || "N/A"}</div>
                <Badge variant="secondary" className="mt-1">
                  {org?.billing_plan || "Free"}
                </Badge>
              </CardContent>
            </Card>

            <Card className="border-dashed">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Button size="sm" className="w-full" asChild>
                  <Link href={`/${orgId}/projects`}>
                    <FolderOpen className="mr-2 h-3 w-3" />
                    View Projects
                  </Link>
                </Button>
                <Button size="sm" variant="outline" className="w-full" asChild>
                  <Link href={`/${orgId}/projects/new`}>
                    <Sparkles className="mr-2 h-3 w-3" />
                    AI Generate
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Separator />

      {/* Quick Start Guide */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Quick Start Guide</CardTitle>
              <CardDescription>Get started with Rootd Research OS in 3 simple steps</CardDescription>
            </div>
            <Badge variant="outline">New User</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="group flex items-start gap-4 p-4 rounded-lg hover:bg-accent/50 transition-colors">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold shadow-sm">
                1
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">Create a Project</h3>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Start by creating a new research project to organize your surveys and forms.
                </p>
                {stats.totalProjects === 0 && (
                  <Button size="sm" variant="outline" className="mt-2" asChild>
                    <Link href={`/${orgId}/projects`}>
                      Create Project
                      <ArrowRight className="ml-2 h-3 w-3" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>

            <Separator />

            <div className="group flex items-start gap-4 p-4 rounded-lg hover:bg-accent/50 transition-colors">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold border-2 border-primary/20">
                2
              </div>
              <div className="flex-1 space-y-1">
                <h3 className="font-semibold">Design Your Survey</h3>
                <p className="text-sm text-muted-foreground">
                  Use AI to generate survey questions or build them manually with our intuitive question builder.
                </p>
                {stats.totalProjects > 0 && (
                  <Button size="sm" variant="outline" className="mt-2" asChild>
                    <Link href={`/${orgId}/projects/${projects[0]?.id}`}>
                      Add Experience
                      <ArrowRight className="ml-2 h-3 w-3" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>

            <Separator />

            <div className="group flex items-start gap-4 p-4 rounded-lg hover:bg-accent/50 transition-colors">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold border-2 border-primary/20">
                3
              </div>
              <div className="flex-1 space-y-1">
                <h3 className="font-semibold">Collect Responses</h3>
                <p className="text-sm text-muted-foreground">
                  Share your survey link and start collecting responses from your audience.
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Share2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    Get a shareable link for each experience
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Projects */}
      {!isLoading && projects.length > 0 && (
        <>
          <Separator />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Recent Projects</h2>
                <p className="text-muted-foreground">Your most recent research projects</p>
              </div>
              <Button variant="outline" asChild>
                <Link href={`/${orgId}/projects`}>
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects.slice(0, 3).map((project) => (
                <Card
                  key={project.id}
                  className="cursor-pointer hover:shadow-md transition-all hover:border-primary/20"
                  onClick={() => router.push(`/${orgId}/projects/${project.id}`)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="line-clamp-1">{project.name}</CardTitle>
                      <Badge variant="secondary" className="shrink-0">
                        {project.status}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {project.goal_description || "No description"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Created {new Date(project.created_at).toLocaleDateString()}</span>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

