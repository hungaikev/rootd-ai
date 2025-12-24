"use client"

import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"

interface ToggleQuestionProps {
  question: Question
  value?: any
  onChange: (value: boolean) => void
}

export function ToggleQuestion({
  question,
  value,
  onChange,
}: ToggleQuestionProps) {
  const boolValue = value === true || value === "true" || value === 1

  return (
    <div className="flex items-center space-x-3">
      <Switch
        id={`question-${question.id}`}
        checked={boolValue}
        onCheckedChange={onChange}
      />
      <Label htmlFor={`question-${question.id}`} className="cursor-pointer">
        {question.title || question.text_prompt || "Toggle"}
      </Label>
    </div>
  )
}

