"use client"

import { use, useState, useEffect } from "react"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { ArrowLeft, Eye } from "lucide-react"
import type { Response } from "@/types/response"
import type { Question } from "@/types/question"
import Link from "next/link"
import { format } from "date-fns"

export default function QuestionResponsesPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string; questionId: string }>
}) {
  const { orgId, projectId, experienceId, questionId } = use(params)
  const { token } = useAuth()
  const [responses, setResponses] = useState<Response[]>([])
  const [question, setQuestion] = useState<Question | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetchResponses()
      fetchQuestion()
    }
  }, [token, questionId])

  const fetchResponses = async () => {
    try {
      const response = await apiClient.get<Response[]>(`/questions/${questionId}/responses`)
      if (response.data) {
        setResponses(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch responses:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchQuestion = async () => {
    try {
      const response = await apiClient.get<Question>(`/questions/${questionId}`)
      if (response.data) {
        setQuestion(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch question:", error)
    }
  }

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
            <BreadcrumbLink href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions`}>
              Questions
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/${questionId}`}>
              Question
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
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/${questionId}`}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <h1 className="text-4xl font-bold tracking-tight">Question Responses</h1>
          </div>
          {question && (
            <p className="text-lg text-muted-foreground">{question.title || question.text_prompt}</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2">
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
            <div className="text-2xl font-bold">
              {responses.filter((r) => r.completed_at).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Responses Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Responses</CardTitle>
          <CardDescription>{responses.length} response(s)</CardDescription>
        </CardHeader>
        <CardContent>
          {responses.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No responses found for this question</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Response ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {responses.map((response) => (
                  <TableRow key={response.id}>
                    <TableCell className="font-mono text-sm">{response.id.slice(0, 8)}...</TableCell>
                    <TableCell>
                      <Badge variant={response.completed_at ? "default" : "secondary"}>
                        {response.completed_at ? "Completed" : "Incomplete"}
                      </Badge>
                    </TableCell>
                    <TableCell>{format(new Date(response.started_at), "MMM d, yyyy HH:mm")}</TableCell>
                    <TableCell>
                      {response.completed_at ? format(new Date(response.completed_at), "MMM d, yyyy HH:mm") : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/responses/${response.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

