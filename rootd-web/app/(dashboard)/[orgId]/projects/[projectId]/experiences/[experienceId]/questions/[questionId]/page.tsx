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
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { ArrowLeft, Edit, Trash2, Copy, Eye } from "lucide-react"
import { normalizeQuestion, type Question } from "@/types/question"
import { QUESTION_TYPE_INFO } from "@/lib/question-types"
import Link from "next/link"

export default function QuestionDetailPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string; questionId: string }>
}) {
  const { orgId, projectId, experienceId, questionId } = use(params)
  const router = useRouter()
  const { token } = useAuth()
  const [question, setQuestion] = useState<Question | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetchQuestion()
    }
  }, [token, questionId])

  const fetchQuestion = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<Question>(`/questions/${questionId}`)
      if (response.data) {
        setQuestion(normalizeQuestion(response.data))
      }
    } catch (error) {
      console.error("Failed to fetch question:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this question?")) return

    try {
      await apiClient.delete(`/questions/${questionId}`)
      router.push(`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions`)
    } catch (error) {
      console.error("Failed to delete question:", error)
      alert("Failed to delete question")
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

  if (!question) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Question Not Found</h1>
          <p className="text-muted-foreground">The question you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  const typeInfo = QUESTION_TYPE_INFO[question.type as keyof typeof QUESTION_TYPE_INFO]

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
            <BreadcrumbPage>Question</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions`}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <h1 className="text-4xl font-bold tracking-tight">{question.title || question.text_prompt}</h1>
            {typeInfo && (
              <Badge variant="outline" className="capitalize text-base">
                {typeInfo.label}
              </Badge>
            )}
          </div>
          {question.description && (
            <p className="text-lg text-muted-foreground">{question.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/${questionId}/responses`}>
              <Eye className="mr-2 h-4 w-4" />
              View Responses
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/${questionId}/analysis`}>
              <Eye className="mr-2 h-4 w-4" />
              Analysis
            </Link>
          </Button>
          <Button variant="outline" size="icon">
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" asChild>
            <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/${questionId}/edit`}>
              <Edit className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="destructive" size="icon" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Separator />

      {/* Question Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Question Information</CardTitle>
            <CardDescription>Basic details about this question</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Type</label>
              <p className="mt-1 text-base font-medium capitalize">{question.type}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Required</label>
              <p className="mt-1 text-base font-medium">{question.required ? "Yes" : "No"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Order</label>
              <p className="mt-1 text-base font-medium">{question.order || question.display_order || 0}</p>
            </div>
            {question.placeholder && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Placeholder</label>
                <p className="mt-1 text-base">{question.placeholder}</p>
              </div>
            )}
            {question.help_text && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Help Text</label>
                <p className="mt-1 text-base">{question.help_text}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
            <CardDescription>Question status and visibility</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Disabled</label>
              <p className="mt-1 text-base font-medium">{question.disabled ? "Yes" : "No"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Hidden</label>
              <p className="mt-1 text-base font-medium">{question.hidden ? "Yes" : "No"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Read Only</label>
              <p className="mt-1 text-base font-medium">{question.read_only ? "Yes" : "No"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Options (if applicable) */}
      {question.options && Array.isArray(question.options) && question.options.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Options</CardTitle>
            <CardDescription>Available choices for this question</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {question.options.map((option: any, index: number) => (
                <div key={index} className="flex items-center gap-2 p-2 rounded-md border">
                  <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                  <span className="flex-1">{typeof option === "string" ? option : option.label || option.key}</span>
                  {typeof option !== "string" && option.description && (
                    <span className="text-sm text-muted-foreground">{option.description}</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

