"use client"

import { use, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2 } from "lucide-react"
import type { Experience } from "@/types/experience"
import type { Question } from "@/types/question"
import { normalizeQuestion } from "@/types/question"
import type { Response, Answer } from "@/types/response"
import { QuestionRenderer } from "@/components/domains/survey/question-renderer"
import { getQuestionText, hasValidAnswer } from "@/lib/question-utils"

export default function PublicSurveyPage({ params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = use(params)
  const router = useRouter()
  const [experience, setExperience] = useState<Experience | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [response, setResponse] = useState<Response | null>(null)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)

  useEffect(() => {
    fetchExperience()
  }, [shortCode])

  const fetchExperience = async () => {
    setIsLoading(true)
    try {
      const expResponse = await apiClient.get<{
        experience: Experience
        questions: Question[]
      }>(`/public/experiences/${shortCode}`)
      if (expResponse.data) {
        setExperience(expResponse.data.experience)
        const normalizedQuestions = expResponse.data.questions.map(normalizeQuestion)
        setQuestions(
          normalizedQuestions.sort((a, b) => (a.order || a.display_order || 0) - (b.order || b.display_order || 0))
        )
        await startResponse(expResponse.data.experience.id)
      }
    } catch (error) {
      console.error("Failed to fetch experience:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const startResponse = async (experienceId: string) => {
    try {
      const response = await apiClient.post<Response>("/public/responses", {
        experience_id: experienceId,
        metadata: {
          user_agent: typeof window !== "undefined" ? window.navigator.userAgent : "",
        },
      })
      if (response.data) {
        setResponse(response.data)
      }
    } catch (error) {
      console.error("Failed to start response:", error)
    }
  }

  const handleAnswer = (questionId: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else {
      handleSubmit()
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSubmit = async () => {
    if (!response) return

    setIsSubmitting(true)
    try {
      // Submit all answers
      const answerArray: Answer[] = Object.entries(answers).map(([questionId, value]) => ({
        question_id: questionId,
        value,
      }))

      await apiClient.post(`/public/responses/${response.id}/answers`, {
        answers: answerArray,
      })

      // Complete the response
      await apiClient.patch(`/public/responses/${response.id}`, {
        completed: true,
      })

      setIsCompleted(true)
    } catch (error) {
      console.error("Failed to submit answers:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading survey...</div>
      </div>
    )
  }

  if (!experience) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Survey not found</h1>
          <p className="text-muted-foreground">The survey you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  if (isCompleted) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Thank you!</h2>
            <p className="text-muted-foreground text-center">
              Your response has been submitted successfully.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0
  
  // Check if current question has a valid answer (handles required validation)
  const canProceed = currentQuestion 
    ? hasValidAnswer(currentQuestion, answers[currentQuestion.id])
    : false

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-2xl">
        <Card className="mt-8">
          <CardHeader>
            <div className="mb-4">
              <Progress value={progress} className="h-2" />
              <p className="mt-2 text-sm text-muted-foreground">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <CardTitle>{experience.type}</CardTitle>
            <CardDescription>Please answer the following questions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {currentQuestion && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">
                    {getQuestionText(currentQuestion)}
                  </h3>
                  {currentQuestion.description && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {currentQuestion.description}
                    </p>
                  )}
                  {currentQuestion.required && (
                    <span className="text-xs text-destructive ml-2">* Required</span>
                  )}
                </div>

                <QuestionRenderer
                  question={currentQuestion}
                  value={answers[currentQuestion.id]}
                  onChange={(value) => handleAnswer(currentQuestion.id, value)}
                />

                {currentQuestion.help_text && (
                  <p className="text-xs text-muted-foreground">
                    {currentQuestion.help_text}
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
              >
                Previous
              </Button>
              <Button onClick={handleNext} disabled={!canProceed || isSubmitting}>
                {currentQuestionIndex === questions.length - 1
                  ? isSubmitting
                    ? "Submitting..."
                    : "Submit"
                  : "Next"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

