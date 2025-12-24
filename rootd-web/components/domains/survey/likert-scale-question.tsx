"use client"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"

interface LikertScaleQuestionProps {
  question: Question
  value?: any
  onChange: (value: string) => void
}

export function LikertScaleQuestion({
  question,
  value,
  onChange,
}: LikertScaleQuestionProps) {
  // Default Likert scale options
  const defaultOptions = [
    "Strongly Disagree",
    "Disagree",
    "Neutral",
    "Agree",
    "Strongly Agree",
  ]

  const options =
    question.options && question.options.length > 0
      ? (question.options as string[])
      : defaultOptions

  return (
    <RadioGroup value={value} onValueChange={onChange} className="space-y-2">
      {options.map((option, index) => (
        <div key={index} className="flex items-center space-x-2">
          <RadioGroupItem value={option} id={`likert-${index}`} />
          <Label htmlFor={`likert-${index}`} className="cursor-pointer flex-1">
            {option}
          </Label>
        </div>
      ))}
    </RadioGroup>
  )
}

