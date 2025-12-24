"use client"

import { use, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { ArrowLeft, Eye, Download, Filter, Search, Trash2, Settings, Plus, Star, Clock } from "lucide-react"
import { Input } from "@/components/ui/input"
import { AdvancedFilter, type FilterGroup } from "@/components/domains/analytics/advanced-filter"
import type { Response } from "@/types/response"
import Link from "next/link"
import { format } from "date-fns"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

export default function ExperienceResponsesPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string }>
}) {
  const { orgId, projectId, experienceId } = use(params)
  const router = useRouter()
  const { token } = useAuth()
  const [responses, setResponses] = useState<Response[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "completed" | "incomplete">("all")
  const [advancedFilters, setAdvancedFilters] = useState<FilterGroup[]>([])
  const [activeView, setActiveView] = useState<string>("all")

  useEffect(() => {
    if (token) {
      fetchResponses()
    }
  }, [token, experienceId])

  const fetchResponses = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<Response[]>(`/experiences/${experienceId}/responses`)
      if (response.data) {
        setResponses(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch responses:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (responseId: string) => {
    if (!confirm("Are you sure you want to delete this response?")) return

    try {
      await apiClient.delete(`/responses/${responseId}`)
      setResponses(responses.filter((r) => r.id !== responseId))
    } catch (error) {
      console.error("Failed to delete response:", error)
      alert("Failed to delete response")
    }
  }

  const filteredResponses = responses.filter((response) => {
    const matchesSearch = searchQuery === "" || response.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "completed" && response.completed_at) ||
      (filterStatus === "incomplete" && !response.completed_at)
    return matchesSearch && matchesFilter
  })

  const completedCount = responses.filter((r) => r.completed_at).length
  const incompleteCount = responses.length - completedCount

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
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
            <BreadcrumbLink href={`/${orgId}/projects/${projectId}`}>Project</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${orgId}/projects/${projectId}/experiences/${experienceId}`}>
              Experience
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Responses</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}`}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <h1 className="text-3xl font-bold tracking-tight">All your responses stay in a single place</h1>
          </div>
          <p className="text-muted-foreground">
            Our built-in features, including Advanced Filtering, Search, Notes, and Ratings, provide plenty of capacity for serious lead generation and research from your submissions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{responses.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCount}</div>
            <p className="text-xs text-muted-foreground">
              {responses.length > 0 ? `${((completedCount / responses.length) * 100).toFixed(1)}%` : "0%"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Incomplete</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{incompleteCount}</div>
            <p className="text-xs text-muted-foreground">
              {responses.length > 0 ? `${((incompleteCount / responses.length) * 100).toFixed(1)}%` : "0%"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Views Tabs */}
      <Tabs value={activeView} onValueChange={setActiveView} className="w-full">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all">
              All submissions {responses.length > 0 && ` ${responses.length}`}
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed {completedCount > 0 && ` ${completedCount}`}
            </TabsTrigger>
            <TabsTrigger value="incomplete">
              Incomplete {incompleteCount > 0 && ` ${incompleteCount}`}
            </TabsTrigger>
            <TabsTrigger value="potential">
              Potential List {0}
            </TabsTrigger>
            <Button variant="ghost" size="icon" className="ml-2">
              <Plus className="h-4 w-4" />
            </Button>
          </TabsList>
        </div>
      </Tabs>

      {/* Search and Filters Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search responses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <AdvancedFilter
              filters={advancedFilters}
              onFiltersChange={setAdvancedFilters}
              availableFields={[
                { value: "status", label: "Status", type: "text" },
                { value: "created_at", label: "Created", type: "date" },
                { value: "completed_at", label: "Completed", type: "date" },
              ]}
            />
            <Button variant="outline" size="sm">
              Sort
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Responses Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Submissions</CardTitle>
              <CardDescription>{filteredResponses.length} response(s) found</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                Expand
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredResponses.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No responses found</p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <input type="checkbox" className="rounded" />
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Created
                      </div>
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        Rating
                      </div>
                    </TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredResponses.map((response) => (
                    <TableRow key={response.id} className="hover:bg-muted/50">
                      <TableCell>
                        <input type="checkbox" className="rounded" />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-primary" />
                          <div>
                            <div className="font-medium">
                              {format(new Date(response.started_at), "EEEE d MMM yyyy")}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(response.started_at), "HH:mm")}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 ml-2">
                            {[1, 2, 3, 4].map((i) => (
                              <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            ))}
                            <Star className="h-3 w-3 text-muted-foreground" />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={response.completed_at ? "default" : "secondary"}>
                          {response.completed_at ? "Completed" : "Incomplete"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(response.started_at), "MMM d, yyyy HH:mm")}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {response.completed_at ? format(new Date(response.completed_at), "MMM d, yyyy HH:mm") : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i <= 4 ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                              }`}
                            />
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" asChild>
                            <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/responses/${response.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(response.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

