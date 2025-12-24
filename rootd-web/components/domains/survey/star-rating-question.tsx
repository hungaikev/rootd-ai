"use client"

import { Star } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Question } from "@/types/question"

interface StarRatingQuestionProps {
  question: Question
  value?: any
  onChange: (value: number) => void
}

export function StarRatingQuestion({
  question,
  value,
  onChange,
}: StarRatingQuestionProps) {
  const maxStars = 5
  const rating = typeof value === "number" ? value : 0

  return (
    <div className="flex gap-1">
      {Array.from({ length: maxStars }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="focus:outline-none"
          aria-label={`Rate ${star} stars`}
        >
          <Star
            className={cn(
              "h-8 w-8 transition-colors",
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-200 text-gray-200 hover:fill-yellow-200 hover:text-yellow-200"
            )}
          />
        </button>
      ))}
    </div>
  )
}

