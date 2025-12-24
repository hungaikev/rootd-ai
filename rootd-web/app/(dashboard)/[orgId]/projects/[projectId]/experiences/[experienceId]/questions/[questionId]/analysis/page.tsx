"use client"

import { use, useState, useEffect } from "react"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { ArrowLeft, MessageSquare } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import type { QuestionStats } from "@/types/insights"
import type { Question } from "@/types/question"
import Link from "next/link"

export default function QuestionAnalysisPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string; questionId: string }>
}) {
  const { orgId, projectId, experienceId, questionId } = use(params)
  const { token } = useAuth()
  const [stats, setStats] = useState<QuestionStats | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetchStats()
      fetchQuestion()
    }
  }, [token, questionId])

  const fetchStats = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<QuestionStats>(`/questions/${questionId}/insights`)
      if (response.data) {
        setStats(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error)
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

  if (!stats) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">No Analytics Data</h1>
          <p className="text-muted-foreground">No responses have been collected for this question yet.</p>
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
            <BreadcrumbPage>Analysis</BreadcrumbPage>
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
            <h1 className="text-4xl font-bold tracking-tight">Question Analysis</h1>
          </div>
          {question && (
            <p className="text-lg text-muted-foreground">{question.title || question.text_prompt}</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Answers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_answers}</div>
          </CardContent>
        </Card>
        {stats.average_rating !== undefined && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.average_rating.toFixed(2)}</div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Charts */}
      {stats.option_counts && Object.keys(stats.option_counts).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Answer Distribution</CardTitle>
            <CardDescription>Distribution of answers for this question</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.entries(stats.option_counts).map(([option, count]) => ({ option, count }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="option" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Text Answers */}
      {stats.text_answers && stats.text_answers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Text Answers
            </CardTitle>
            <CardDescription>{stats.text_answers.length} answer(s)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {stats.text_answers.map((answer, index) => (
                <div key={index} className="p-3 bg-muted rounded-md text-sm">
                  {answer}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

