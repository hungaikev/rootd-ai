"use client"

import { use, useState, useEffect } from "react"
import Link from "next/link"
import { useAuth } from "@/lib/hooks/use-auth"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ArrowLeft, Plus, Search, Edit, Trash2, GripVertical, Eye, Copy, MoreVertical, HelpCircle, Settings, Download, Filter, Maximize2, ArrowUpDown, Clock, Star, CheckSquare } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { AdvancedFilter, type FilterGroup } from "@/components/domains/analytics/advanced-filter"
import type { Question } from "@/types/question"
import { normalizeQuestion } from "@/types/question"
import type { Experience } from "@/types/experience"
import { QUESTION_TYPE_INFO } from "@/lib/question-types"
import type { QuestionType } from "@/types/question"

export default function ExperienceQuestionsPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string }>
}) {
  const { orgId, projectId, experienceId } = use(params)
  const { token } = useAuth()
  const [experience, setExperience] = useState<Experience | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [activeView, setActiveView] = useState<string>("all")
  const [advancedFilters, setAdvancedFilters] = useState<FilterGroup[]>([])

  useEffect(() => {
    if (token) {
      fetchExperience()
      fetchQuestions()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        const normalized = response.data.map(normalizeQuestion)
        normalized.sort((a, b) => (a.order || a.display_order || 0) - (b.order || b.display_order || 0))
        setQuestions(normalized)
      }
    } catch (error) {
      console.error("Failed to fetch questions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteClick = (question: Question) => {
    setQuestionToDelete(question)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!questionToDelete) return

    setIsDeleting(true)
    try {
      await apiClient.delete(`/questions/${questionToDelete.id}`)
      setQuestions(questions.filter((q: Question) => q.id !== questionToDelete.id))
      setDeleteDialogOpen(false)
      setQuestionToDelete(null)
    } catch (error) {
      console.error("Failed to delete question:", error)
      alert("Failed to delete question. Please try again.")
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDuplicateQuestion = async (question: Question) => {
    try {
      const duplicateRequest = {
        type: question.type,
        title: `${question.title || question.text_prompt} (Copy)`,
        text_prompt: `${question.text_prompt || question.title} (Copy)`,
        description: question.description,
        required: question.required,
        order: questions.length + 1,
        display_order: questions.length + 1,
        options: question.options,
        config: question.config,
        validation: question.validation,
        logic: question.logic,
        placeholder: question.placeholder,
        help_text: question.help_text,
        disabled: question.disabled,
        hidden: question.hidden,
        read_only: question.read_only,
      }

      const response = await apiClient.post<Question>(
        `/experiences/${experienceId}/questions`,
        duplicateRequest
      )

      if (response.data) {
        await fetchQuestions()
      }
    } catch (error) {
      console.error("Failed to duplicate question:", error)
      alert("Failed to duplicate question. Please try again.")
    }
  }

  const filteredQuestions = questions.filter((question: Question) => {
    const matchesSearch =
      searchQuery === "" ||
      question.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.text_prompt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.description?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesType = typeFilter === "all" || question.type === typeFilter
    
    // Filter by active view tab
    let matchesView = true
    if (activeView === "required") {
      matchesView = question.required === true
    } else if (activeView === "optional") {
      matchesView = question.required !== true
    } else if (activeView === "with-options") {
      matchesView = question.options && Array.isArray(question.options) && question.options.length > 0
    }
    
    return matchesSearch && matchesType && matchesView
  })

  const questionTypes = Array.from(new Set(questions.map((q: Question) => q.type))).sort() as (QuestionType | string)[]

  const getQuestionTypeLabel = (type: QuestionType | string): string => {
    if (type in QUESTION_TYPE_INFO) {
      return QUESTION_TYPE_INFO[type as QuestionType].label
    }
    return String(type).replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getQuestionTypeColor = (type: QuestionType | string): string => {
    const typeInfo = type in QUESTION_TYPE_INFO ? QUESTION_TYPE_INFO[type as QuestionType] : null
    if (!typeInfo) return "bg-gray-100 text-gray-800"
    
    const categoryColors: Record<string, string> = {
      "Text Input": "bg-blue-100 text-blue-800",
      "Selection": "bg-purple-100 text-purple-800",
      "Rating": "bg-yellow-100 text-yellow-800",
      "Date & Time": "bg-green-100 text-green-800",
      "File & Media": "bg-orange-100 text-orange-800",
      "Advanced Input": "bg-indigo-100 text-indigo-800",
      "Location": "bg-pink-100 text-pink-800",
      "Complex": "bg-red-100 text-red-800",
      "Specialized": "bg-teal-100 text-teal-800",
    }
    
    return categoryColors[typeInfo.category] || "bg-gray-100 text-gray-800"
  }

  const getOptionsCount = (question: Question): number => {
    if (!question.options) return 0
    if (Array.isArray(question.options)) {
      return question.options.length
    }
    return 0
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Separator />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-4 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-md" />
              ))}
            </div>
          </CardContent>
        </Card>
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
            <BreadcrumbPage>Questions</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">All your questions stay in a single place</h1>
        <p className="text-muted-foreground">
          Our built-in features, including Advanced Filtering, Search, and Organization, provide plenty of capacity for managing your form questions effectively.
        </p>
      </div>

      {/* Top Bar with Tabs and Controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Select defaultValue={experienceId}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select experience" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={experienceId}>
                {experience?.title || experience?.type || "Current Experience"}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs value={activeView} onValueChange={setActiveView} className="flex-1">
          <TabsList className="mx-auto">
            <TabsTrigger value="all">
              All questions {questions.length > 0 && ` ${questions.length}`}
            </TabsTrigger>
            <TabsTrigger value="required">
              Required {questions.filter((q) => q.required).length > 0 && ` ${questions.filter((q) => q.required).length}`}
            </TabsTrigger>
            <TabsTrigger value="optional">
              Optional {questions.filter((q) => !q.required).length > 0 && ` ${questions.filter((q) => !q.required).length}`}
            </TabsTrigger>
            <TabsTrigger value="with-options">
              With Options {questions.filter((q) => q.options && Array.isArray(q.options) && q.options.length > 0).length > 0 && ` ${questions.filter((q) => q.options && Array.isArray(q.options) && q.options.length > 0).length}`}
            </TabsTrigger>
            <Button variant="ghost" size="icon" className="ml-2">
              <Plus className="h-4 w-4" />
            </Button>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Maximize2 className="mr-2 h-4 w-4" />
            Expand
          </Button>
          <Button variant="outline" size="sm">
            <ArrowUpDown className="mr-2 h-4 w-4" />
            Sort
          </Button>
          <AdvancedFilter
            filters={advancedFilters}
            onFiltersChange={setAdvancedFilters}
            availableFields={[
              { value: "type", label: "Type", type: "text" },
              { value: "required", label: "Required", type: "text" },
              { value: "created_at", label: "Created", type: "date" },
            ]}
          />
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Questions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Questions</CardTitle>
              <CardDescription>{filteredQuestions.length} question(s) found</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Maximize2 className="mr-2 h-4 w-4" />
                Expand
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredQuestions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No questions found</p>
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
                    <TableHead className="min-w-[300px]">Question</TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <CheckSquare className="h-4 w-4" />
                        Type
                      </div>
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        Options
                      </div>
                    </TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredQuestions.map((question: Question, index: number) => {
                    const optionsCount = getOptionsCount(question)
                    const typeColor = getQuestionTypeColor(question.type)
                    const createdDate = question.created_at ? new Date(question.created_at) : new Date()
                    
                    return (
                      <TableRow key={question.id} className="hover:bg-muted/50">
                        <TableCell>
                          <input type="checkbox" className="rounded" />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-primary" />
                            <div>
                              <div className="font-medium text-sm">
                                {createdDate.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {createdDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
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
                          <div className="space-y-1">
                            <div className="font-medium leading-tight">
                              {question.title || question.text_prompt || "Untitled Question"}
                            </div>
                            {question.description && (
                              <div className="text-sm text-muted-foreground line-clamp-1">
                                {question.description}
                              </div>
                            )}
                            {question.placeholder && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Placeholder: "{question.placeholder}"
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={`${typeColor} border-0 font-medium`}
                          >
                            {getQuestionTypeLabel(question.type)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {question.required ? (
                              <Badge variant="destructive" className="w-fit text-xs">Required</Badge>
                            ) : (
                              <Badge variant="secondary" className="w-fit text-xs">Optional</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {optionsCount > 0 ? (
                              <>
                                {[1, 2, 3, 4, 5].map((i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i <= Math.min(optionsCount, 5) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                                    }`}
                                  />
                                ))}
                                <span className="text-xs text-muted-foreground ml-1">
                                  {optionsCount}
                                </span>
                              </>
                            ) : (
                              <span className="text-sm text-muted-foreground">-</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" asChild>
                              <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/${question.id}`}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(question)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Question</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this question? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {questionToDelete && (
            <div className="py-4">
              <div className="rounded-md bg-muted p-4">
                <div className="font-medium">
                  {questionToDelete.title || questionToDelete.text_prompt}
                </div>
                {questionToDelete.description && (
                  <div className="text-sm text-muted-foreground mt-1">
                    {questionToDelete.description}
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false)
                setQuestionToDelete(null)
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Question"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

