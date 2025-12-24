"use client"

import { use, useState, useEffect } from "react"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { ArrowLeft, TrendingUp, Users, CheckCircle2, MessageSquare } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import type { ExperienceStats, QuestionStats } from "@/types/insights"
import Link from "next/link"

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"]

export default function ExperienceAnalysisPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string }>
}) {
  const { orgId, projectId, experienceId } = use(params)
  const { token } = useAuth()
  const [insights, setInsights] = useState<ExperienceStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetchInsights()
    }
  }, [token, experienceId])

  const fetchInsights = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<ExperienceStats>(`/experiences/${experienceId}/insights`)
      if (response.data) {
        setInsights(response.data)
      }
    } catch (error) {
      console.error("Failed to fetch insights:", error)
    } finally {
      setIsLoading(false)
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

  if (!insights) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">No Analytics Data</h1>
          <p className="text-muted-foreground">No responses have been collected yet.</p>
        </div>
      </div>
    )
  }

  const completionRate = insights.total_responses > 0 
    ? (insights.completed_responses / insights.total_responses) * 100 
    : 0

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
            <BreadcrumbPage>Analysis</BreadcrumbPage>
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
            <h1 className="text-4xl font-bold tracking-tight">Experience Analysis</h1>
          </div>
          <p className="text-lg text-muted-foreground">Analytics and insights for this experience</p>
        </div>
      </div>

      <Separator />

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.total_responses}</div>
            <p className="text-xs text-muted-foreground">All responses received</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.completed_responses}</div>
            <p className="text-xs text-muted-foreground">
              {insights.total_responses > 0
                ? `${completionRate.toFixed(1)}% completion rate`
                : "No responses yet"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Successfully completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Response Status Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Response Status</CardTitle>
          <CardDescription>Distribution of completed vs incomplete responses</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: "Completed", value: insights.completed_responses },
                  { name: "Incomplete", value: insights.total_responses - insights.completed_responses },
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {[
                  { name: "Completed", value: insights.completed_responses },
                  { name: "Incomplete", value: insights.total_responses - insights.completed_responses },
                ].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Question Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Question Statistics</CardTitle>
          <CardDescription>Analytics for each question in this experience</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="questions">Questions</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Response Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Completed", value: insights.completed_responses },
                            { name: "Incomplete", value: insights.total_responses - insights.completed_responses },
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {[
                            { name: "Completed", value: insights.completed_responses },
                            { name: "Incomplete", value: insights.total_responses - insights.completed_responses },
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="questions" className="space-y-4">
              {insights.question_stats.map((questionStat) => (
                <QuestionStatCard key={questionStat.question_id} stats={questionStat} />
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

function QuestionStatCard({ stats }: { stats: QuestionStats }) {
  if (stats.total_answers === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{stats.question_text}</CardTitle>
          <CardDescription>No answers yet</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (stats.option_counts && Object.keys(stats.option_counts).length > 0) {
    const chartData = Object.entries(stats.option_counts).map(([option, count]) => ({
      option,
      count,
    }))

    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{stats.question_text}</CardTitle>
          <CardDescription>{stats.total_answers} responses</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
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
    )
  }

  if (stats.average_rating !== undefined) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{stats.question_text}</CardTitle>
          <CardDescription>{stats.total_answers} responses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{stats.average_rating.toFixed(2)}</div>
          <p className="text-sm text-muted-foreground">Average rating</p>
        </CardContent>
      </Card>
    )
  }

  if (stats.text_answers && stats.text_answers.length > 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            {stats.question_text}
          </CardTitle>
          <CardDescription>{stats.total_answers} responses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {stats.text_answers.slice(0, 10).map((answer, index) => (
              <div key={index} className="p-2 bg-muted rounded-md text-sm">
                {answer}
              </div>
            ))}
            {stats.text_answers.length > 10 && (
              <p className="text-xs text-muted-foreground">
                Showing 10 of {stats.text_answers.length} responses
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{stats.question_text}</CardTitle>
        <CardDescription>{stats.total_answers} responses</CardDescription>
      </CardHeader>
    </Card>
  )
}

