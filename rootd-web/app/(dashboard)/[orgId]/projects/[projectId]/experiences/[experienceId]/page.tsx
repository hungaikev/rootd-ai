"use client"

import { use, useState, useEffect } from "react"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyMedia,
  EmptyContent,
} from "@/components/ui/empty"
import { Plus, Settings, Copy, ExternalLink, Trash2, HelpCircle, CheckCircle2, XCircle, ArrowRight, Users, BarChart, Download, LayoutGrid, List, Eye } from "lucide-react"
import Link from "next/link"
import { Label } from "@/components/ui/label"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { WorkflowBuilder } from "@/components/domains/experience/workflow-builder"
import type { Experience } from "@/types/experience"
import type { Question } from "@/types/question"
import { normalizeQuestion } from "@/types/question"
import { QUESTION_TYPE_INFO } from "@/lib/question-types"
import type { QuestionType } from "@/types/question"

export default function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string }>
}) {
  const { orgId, projectId, experienceId } = use(params)
  const { token } = useAuth()
  const [experience, setExperience] = useState<Experience | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState<"list" | "workflow">("workflow")

  useEffect(() => {
    if (token) {
      fetchExperience()
      fetchQuestions()
    }
  }, [token, experienceId])

  const fetchExperience = async () => {
    try {
      const response = await apiClient.get<Experience>(`/experiences/${experienceId}`)
      if (response.data) {
        setExperience(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch experience:", error)
    }
  }

  const fetchQuestions = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<Question[]>(
        `/experiences/${experienceId}/questions`
      )
      if (response.data) {
        // Normalize questions (ensure title/order are set from legacy fields)
        const normalizedQuestions = response.data.map(normalizeQuestion)
        normalizedQuestions.sort((a, b) => (a.order || a.display_order || 0) - (b.order || b.display_order || 0))
        setQuestions(normalizedQuestions)
      }
    } catch (error) {
      console.error("Failed to fetch questions:", error)
    } finally {
      setIsLoading(false)
    }
  }


  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm("Are you sure you want to delete this question?")) return

    try {
      await apiClient.delete(`/questions/${questionId}`)
      setQuestions(questions.filter((q: Question) => q.id !== questionId))
    } catch (error) {
      console.error("Failed to delete question:", error)
    }
  }

  const copyShortCode = () => {
    if (experience?.short_code) {
      const url = `${window.location.origin}/s/${experience.short_code}`
      navigator.clipboard.writeText(url)
      alert("Survey link copied to clipboard!")
    }
  }

  const getQuestionTypeLabel = (type: QuestionType | string): string => {
    if (type in QUESTION_TYPE_INFO) {
      return QUESTION_TYPE_INFO[type as QuestionType].label
    }
    return String(type).replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-6 w-96" />
        <Separator />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-32" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!experience) {
    return (
      <Empty>
        <EmptyMedia>
          <Settings className="h-12 w-12 text-muted-foreground" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>Experience not found</EmptyTitle>
          <EmptyDescription>
            The experience you're looking for doesn't exist or you don't have access to it.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  const publicUrl = experience.short_code
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/s/${experience.short_code}`
    : null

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
            <BreadcrumbPage className="capitalize">{experience.type}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold tracking-tight capitalize">{experience.type}</h1>
            <Badge variant={experience.is_conversational ? "default" : "secondary"}>
              {experience.is_conversational ? "Conversational" : "Standard"}
            </Badge>
          </div>
          <p className="text-lg text-muted-foreground">
            Manage questions and share your experience with respondents
          </p>
        </div>
        <div className="flex gap-2">
          {publicUrl && (
            <>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" onClick={copyShortCode}>
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Link
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Copy survey link to clipboard</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" onClick={() => window.open(publicUrl, "_blank")}>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Preview
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Open survey in new tab</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </>
          )}
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/responses`}>
                <Users className="mr-2 h-4 w-4" />
                Responses
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/analysis`}>
                <BarChart className="mr-2 h-4 w-4" />
                Analysis
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/export`}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/settings`}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      {/* Public Access Card */}
      {experience.short_code && (
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Public Access</CardTitle>
                <CardDescription>Share this link to collect responses</CardDescription>
              </div>
              <Badge variant="outline" className="font-mono">
                {experience.short_code}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Input
                value={publicUrl || ""}
                readOnly
                className="font-mono text-sm bg-background"
              />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm" onClick={copyShortCode}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Copy link</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Questions Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Questions</h2>
          <p className="text-sm text-muted-foreground">
            {questions.length === 0
              ? "Add questions to start collecting responses"
              : `${questions.length} question${questions.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions`}>
              <Settings className="mr-2 h-4 w-4" />
              Manage
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/new`}>
              <Plus className="mr-2 h-4 w-4" />
              Add Question
            </Link>
          </Button>
        </div>
      </div>

      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "list" | "workflow")} className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="workflow">
              <LayoutGrid className="mr-2 h-4 w-4" />
              Visual Flow
            </TabsTrigger>
            <TabsTrigger value="list">
              <List className="mr-2 h-4 w-4" />
              List View
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="workflow" className="mt-0">
          {questions.length === 0 ? (
            <Empty>
              <EmptyMedia>
                <HelpCircle className="h-12 w-12 text-muted-foreground" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>No questions yet</EmptyTitle>
                <EmptyDescription>
                  Add your first question to start collecting responses from your audience.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button asChild>
                  <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/new`}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Question
                  </Link>
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <WorkflowBuilder
              questions={questions}
              onQuestionClick={(questionId) => {
                window.location.href = `/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/${questionId}`
              }}
              onAddQuestion={() => {
                window.location.href = `/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/new`
              }}
            />
          )}
        </TabsContent>

        <TabsContent value="list" className="mt-0">
          {questions.length === 0 ? (
            <Empty>
              <EmptyMedia>
                <HelpCircle className="h-12 w-12 text-muted-foreground" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>No questions yet</EmptyTitle>
                <EmptyDescription>
                  Add your first question to start collecting responses from your audience.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button asChild>
                  <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/new`}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Question
                  </Link>
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="space-y-3">
              {questions.map((question: Question, index: number) => (
                <Card key={question.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                            {index + 1}
                          </span>
                          <CardTitle className="text-lg">
                            {question.title || question.text_prompt || "Untitled Question"}
                          </CardTitle>
                          {question.required && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge variant="destructive" className="shrink-0">
                                    Required
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>This question is required</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                        </div>
                        <div className="flex items-center gap-2 ml-9">
                          <Badge variant="outline" className="capitalize">
                            {getQuestionTypeLabel(question.type)}
                          </Badge>
                          {question.description && (
                            <span className="text-sm text-muted-foreground line-clamp-1">
                              {question.description}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" asChild>
                                <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/${question.id}`}>
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>View question details</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteQuestion(question.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Delete question</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </div>
                  </CardHeader>
                  {question.options && Array.isArray(question.options) && question.options.length > 0 && (
                    <CardContent className="pt-0">
                      <Separator className="mb-4" />
                      <div className="space-y-2">
                        <Label className="text-xs font-medium text-muted-foreground">Options:</Label>
                        <div className="flex flex-wrap gap-2">
                          {question.options.map((option: any, optIndex: number) => {
                            const optionLabel = typeof option === "object" && option !== null && "label" in option
                              ? option.label
                              : String(option)
                            return (
                              <Badge key={optIndex} variant="secondary" className="font-normal">
                                {optionLabel}
                              </Badge>
                            )
                          })}
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

