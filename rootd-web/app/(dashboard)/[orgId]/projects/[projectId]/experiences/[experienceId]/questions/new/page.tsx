"use client"

import React, { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
} from "@/components/ui/empty"
import { 
  ArrowLeft, 
  Search, 
  Type, 
  Mail, 
  Phone, 
  ChevronDown, 
  Upload, 
  MessageSquare, 
  Globe, 
  CheckSquare, 
  Star, 
  FileText,
  Hash,
  Calendar,
  Clock,
  MapPin,
  Image as ImageIcon,
  PenTool,
  CreditCard,
  Lock,
  Sliders,
  Grid3x3,
  Table as TableIcon,
  Repeat,
  Layers,
  EyeOff,
  Shield,
  KeyRound
} from "lucide-react"
import { QUESTION_TYPE_INFO } from "@/lib/question-types"
import type { QuestionType } from "@/types/question"
import { cn } from "@/lib/utils"

// Icon mapping for question types
const QUESTION_TYPE_ICONS: Record<QuestionType, React.ComponentType<{ className?: string }>> = {
  short_text: Type,
  long_text: MessageSquare,
  text: Type,
  email: Mail,
  phone: Phone,
  url: Globe,
  number: Hash,
  currency: CreditCard,
  percentage: Hash,
  single_select: CheckSquare,
  multi_select: CheckSquare,
  dropdown: ChevronDown,
  radio: CheckSquare,
  yes_no: CheckSquare,
  true_false: CheckSquare,
  toggle: Sliders,
  multiple_choice: CheckSquare,
  single_choice: CheckSquare,
  rating: Star,
  star_rating: Star,
  nps: Star,
  likert: Sliders,
  slider: Sliders,
  date: Calendar,
  time: Clock,
  datetime: Calendar,
  file: Upload,
  image: ImageIcon,
  signature: PenTool,
  address: MapPin,
  geopoint: MapPin,
  matrix: Grid3x3,
  table: TableIcon,
  repeater: Repeat,
  ranking: Layers,
  group: Layers,
  section: Layers,
  hidden: EyeOff,
  consent: Shield,
  otp: KeyRound,
  payment: CreditCard,
}

export default function NewQuestionPage({
  params,
}: {
  params: Promise<{ orgId: string; projectId: string; experienceId: string }>
}) {
  const { orgId, projectId, experienceId } = use(params)
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [hoveredType, setHoveredType] = useState<QuestionType | null>(null)

  // Get all question types, excluding legacy aliases for cleaner UI
  const mainQuestionTypes = Object.entries(QUESTION_TYPE_INFO).filter(
    ([type]) => !["text", "multiple_choice", "single_choice"].includes(type)
  ) as [QuestionType, typeof QUESTION_TYPE_INFO[QuestionType]][]

  const filteredTypes = mainQuestionTypes.filter(
    ([type, info]) =>
      searchQuery === "" ||
      info.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      info.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      type.toLowerCase().includes(searchQuery.toLowerCase())
  )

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
            <BreadcrumbPage>New Question</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/${orgId}/projects/${projectId}/experiences/${experienceId}/questions`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
          </Button>
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Select Question Type</h1>
          <p className="text-muted-foreground">
            Choose a question type to add to your form
          </p>
        </div>
      </div>

      <Separator />

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search question types..."
          value={searchQuery}
          onChange={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
          className="pl-10"
        />
      </div>

      {/* Question Types Grid */}
      {filteredTypes.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {filteredTypes.map(([type, info]) => {
            const Icon = QUESTION_TYPE_ICONS[type] || Type
            const isHovered = hoveredType === type
            
            return (
              <button
                key={type}
                onClick={() =>
                  router.push(
                    `/${orgId}/projects/${projectId}/experiences/${experienceId}/questions/new/${type}`
                  )
                }
                onMouseEnter={() => setHoveredType(type)}
                onMouseLeave={() => setHoveredType(null)}
                className={cn(
                  "flex items-center gap-3 p-4 rounded-lg border-2 transition-all text-left",
                  "hover:shadow-md hover:border-primary/50",
                  "bg-white dark:bg-card",
                  isHovered && "border-primary bg-primary/5"
                )}
              >
                <div className={cn(
                  "flex-shrink-0 w-10 h-10 rounded-md flex items-center justify-center",
                  "bg-muted dark:bg-muted/50",
                  isHovered && "bg-primary/10"
                )}>
                  <Icon className={cn(
                    "h-5 w-5 text-muted-foreground",
                    isHovered && "text-primary"
                  )} />
                </div>
                <span className="font-medium text-sm flex-1">
                  {info.label}
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <Empty>
          <EmptyMedia>
            <Search className="h-12 w-12 text-muted-foreground" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No question types found</EmptyTitle>
            <EmptyDescription>
              No question types match your search "{searchQuery}". Try a different search term or{" "}
              <button
                onClick={() => setSearchQuery("")}
                className="text-primary hover:underline"
              >
                clear your search
              </button>
              .
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}

