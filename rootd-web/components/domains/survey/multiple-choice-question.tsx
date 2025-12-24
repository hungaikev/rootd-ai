"use client"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"
import { getQuestionOptions } from "@/lib/question-utils"

interface MultipleChoiceQuestionProps {
  question: Question
  value?: any
  onChange: (value: string) => void
}

export function MultipleChoiceQuestion({
  question,
  value,
  onChange,
}: MultipleChoiceQuestionProps) {
  const options = getQuestionOptions(question)

  return (
    <RadioGroup value={value} onValueChange={onChange}>
      {options.map((option) => (
        <div key={option.key} className="flex items-center space-x-2">
          <RadioGroupItem value={option.key} id={`option-${option.key}`} />
          <Label htmlFor={`option-${option.key}`} className="cursor-pointer">
            {option.label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  )
}

