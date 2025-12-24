"use client"

import { use, useState, useEffect } from "react"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { ArrowLeft, Trash2 } from "lucide-react"
import type { Response } from "@/types/response"
import type { Question } from "@/types/question"
import Link from "next/link"
import { format } from "date-fns"

interface ResponseWithAnswers extends Response {
  answers: Array<{
    id: string
    question_id: string
    value_text?: string
    value_number?: number
    value_json?: any
    created_at: string
  }>
}

export default function ResponseDetailPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string; responseId: string }>
}) {
  const { orgId, projectId, experienceId, responseId } = use(params)
  const { token } = useAuth()
  const [response, setResponse] = useState<ResponseWithAnswers | null>(null)
  const [questions, setQuestions] = useState<Record<string, Question>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetchResponse()
      fetchQuestions()
    }
  }, [token, responseId, experienceId])

  const fetchResponse = async () => {
    try {
      const response = await apiClient.get<ResponseWithAnswers>(`/responses/${responseId}`)
      if (response.data) {
        setResponse(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch response:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchQuestions = async () => {
    try {
      const response = await apiClient.get<Question[]>(`/experiences/${experienceId}/questions`)
      if (response.data) {
        const questionsMap: Record<string, Question> = {}
        response.data.forEach((q) => {
          questionsMap[q.id] = q
        })
        setQuestions(questionsMap)
      }
    } catch (error) {
      console.error("Failed to fetch questions:", error)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this response?")) return

    try {
      await apiClient.delete(`/responses/${responseId}`)
      window.location.href = `/${orgId}/projects/${projectId}/experiences/${experienceId}/responses`
    } catch (error) {
      console.error("Failed to delete response:", error)
      alert("Failed to delete response")
    }
  }

  const formatAnswer = (answer: ResponseWithAnswers["answers"][0]) => {
    if (answer.value_text) return answer.value_text
    if (answer.value_number !== undefined) return answer.value_number.toString()
    if (answer.value_json) {
      if (Array.isArray(answer.value_json)) {
        return answer.value_json.join(", ")
      }
      if (typeof answer.value_json === "object") {
        return JSON.stringify(answer.value_json, null, 2)
      }
      return String(answer.value_json)
    }
    return "-"
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!response) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Response Not Found</h1>
          <p className="text-muted-foreground">The response you're looking for doesn't exist.</p>
        </div>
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
            <BreadcrumbLink href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/responses`}>
              Responses
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Response</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/responses`}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <h1 className="text-4xl font-bold tracking-tight">Response Details</h1>
            <Badge variant={response.completed_at ? "default" : "secondary"}>
              {response.completed_at ? "Completed" : "Incomplete"}
            </Badge>
          </div>
          <p className="text-lg text-muted-foreground">Response ID: {response.id}</p>
        </div>
        <Button variant="destructive" onClick={handleDelete}>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </div>

      <Separator />

      {/* Response Info */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Response Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Started</label>
              <p className="mt-1 text-base">{format(new Date(response.started_at), "MMM d, yyyy HH:mm:ss")}</p>
            </div>
            {response.completed_at && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Completed</label>
                <p className="mt-1 text-base">{format(new Date(response.completed_at), "MMM d, yyyy HH:mm:ss")}</p>
              </div>
            )}
            {response.hash && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Hash</label>
                <p className="mt-1 font-mono text-sm break-all">{response.hash}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Metadata</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm overflow-auto max-h-64 bg-muted p-4 rounded-md">
              {JSON.stringify(response.metadata, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>

      {/* Answers */}
      <Card>
        <CardHeader>
          <CardTitle>Answers</CardTitle>
          <CardDescription>{response.answers?.length || 0} answer(s)</CardDescription>
        </CardHeader>
        <CardContent>
          {!response.answers || response.answers.length === 0 ? (
            <p className="text-muted-foreground">No answers submitted yet</p>
          ) : (
            <div className="space-y-4">
              {response.answers.map((answer) => {
                const question = questions[answer.question_id]
                return (
                  <div key={answer.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-medium">{question?.title || question?.text_prompt || "Unknown Question"}</h3>
                        {question?.description && (
                          <p className="text-sm text-muted-foreground mt-1">{question.description}</p>
                        )}
                      </div>
                      {question && (
                        <Badge variant="outline" className="capitalize">
                          {question.type}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-3">
                      <label className="text-sm font-medium text-muted-foreground">Answer</label>
                      <div className="mt-1 p-3 bg-muted rounded-md">
                        <pre className="text-sm whitespace-pre-wrap">{formatAnswer(answer)}</pre>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Answered: {format(new Date(answer.created_at), "MMM d, yyyy HH:mm:ss")}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

