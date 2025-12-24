"use client"

import { useEffect } from "react"
import type { Question } from "@/types/question"

interface HiddenQuestionProps {
  question: Question
  value?: any
  onChange: (value: any) => void
}

export function HiddenQuestion({
  question,
  value,
  onChange,
}: HiddenQuestionProps) {
  // Hidden questions should set their default value automatically
  useEffect(() => {
    if (value === undefined && question.default_value) {
      onChange(question.default_value)
    }
  }, [question.default_value, value, onChange])

  // Hidden questions don't render anything visible
  return null
}

