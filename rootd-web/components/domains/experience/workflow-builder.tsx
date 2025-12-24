"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, GripVertical, Eye, Clock, Users } from "lucide-react"
import type { Question } from "@/types/question"
import { QUESTION_TYPE_INFO } from "@/lib/question-types"
import { cn } from "@/lib/utils"

interface WorkflowBuilderProps {
  questions: Question[]
  onQuestionClick?: (questionId: string) => void
  onAddQuestion?: () => void
}

export function WorkflowBuilder({ questions, onQuestionClick, onAddQuestion }: WorkflowBuilderProps) {
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null)

  const handleQuestionClick = (questionId: string) => {
    setSelectedQuestion(questionId)
    onQuestionClick?.(questionId)
  }

  const sortedQuestions = [...questions].sort((a, b) => (a.order || 0) - (b.order || 0))

  return (
    <div className="relative min-h-[600px] bg-muted/30 rounded-lg p-8">
      {/* Canvas Background */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px),
                          linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)`,
        backgroundSize: '20px 20px'
      }} />

      {/* Questions Flow */}
      <div className="relative space-y-6">
        {sortedQuestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-center space-y-4">
              <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <Plus className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Start building your form</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Add your first question to get started
                </p>
              </div>
              <Button onClick={onAddQuestion}>
                <Plus className="mr-2 h-4 w-4" />
                Add Question
              </Button>
            </div>
          </div>
        ) : (
          <>
            {sortedQuestions.map((question, index) => {
              const typeInfo = QUESTION_TYPE_INFO[question.type as keyof typeof QUESTION_TYPE_INFO]
              const isSelected = selectedQuestion === question.id
              const hasNext = index < sortedQuestions.length - 1

              return (
                <div key={question.id} className="relative">
                  {/* Connection Line */}
                  {hasNext && (
                    <div className="absolute left-8 top-20 h-6 w-0.5 bg-border" />
                  )}

                  {/* Question Card */}
                  <div
                    className={cn(
                      "relative cursor-pointer transition-all",
                      isSelected && "scale-105"
                    )}
                    onClick={() => handleQuestionClick(question.id)}
                  >
                    <Card
                      className={cn(
                        "hover:shadow-lg transition-all border-2",
                        isSelected ? "border-primary shadow-md" : "border-border"
                      )}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold mt-1">
                              {index + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <CardTitle className="text-base leading-tight">
                                  {question.title || question.text_prompt || "Untitled Question"}
                                </CardTitle>
                                {question.required && (
                                  <Badge variant="destructive" className="text-xs">
                                    Required
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="outline" className="text-xs capitalize">
                                  {typeInfo?.label || question.type}
                                </Badge>
                                {question.description && (
                                  <span className="text-xs text-muted-foreground line-clamp-1">
                                    {question.description}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {/* In-Flow Analytics */}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground border-t pt-3">
                          <div className="flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5" />
                            <span>2,300</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Eye className="h-3.5 w-3.5" />
                            <span>80%</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" />
                            <span>15m</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )
            })}

            {/* Add Question Button */}
            <div className="relative">
              <div className="absolute left-8 top-0 h-6 w-0.5 bg-border" />
              <Button
                variant="outline"
                className="w-full border-dashed"
                onClick={onAddQuestion}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Question
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

