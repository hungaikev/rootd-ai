"use client"

import { Button } from "@/components/ui/button"
import type { Question } from "@/types/question"

interface RatingQuestionProps {
  question: Question
  value?: any
  onChange: (value: number) => void
}

export function RatingQuestion({ question, value, onChange }: RatingQuestionProps) {
  // Default to 5-point scale if not specified
  const maxRating = (question.options?.[0] as number) || 5
  const scale = Array.from({ length: maxRating }, (_, i) => i + 1)

  return (
    <div className="flex gap-2">
      {scale.map((rating) => (
        <Button
          key={rating}
          type="button"
          variant={value === rating ? "default" : "outline"}
          onClick={() => onChange(rating)}
          className="h-12 w-12"
        >
          {rating}
        </Button>
      ))}
    </div>
  )
}

