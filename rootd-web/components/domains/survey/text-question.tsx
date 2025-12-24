"use client"

import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import type { Question } from "@/types/question"

interface TextQuestionProps {
  question: Question
  value?: any
  onChange: (value: string) => void
  inputType?: "text" | "url" | "email"
  rows?: number
}

export function TextQuestion({
  question,
  value,
  onChange,
  inputType = "text",
  rows,
}: TextQuestionProps) {
  // Determine if this should be a textarea (long_text) or input (short_text)
  const isLongText = question.type === "long_text" || (inputType === "text" && rows && rows > 1)
  const actualInputType = inputType === "text" ? "text" : inputType
  const placeholder = question.placeholder || (isLongText ? "Type your answer here..." : "Enter your answer...")

  if (isLongText) {
    return (
      <Textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows || 4}
        className="w-full"
      />
    )
  }

  return (
    <Input
      type={actualInputType}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full"
    />
  )
}

