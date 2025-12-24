"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"
import { getQuestionOptions } from "@/lib/question-utils"

interface CheckboxQuestionProps {
  question: Question
  value?: any
  onChange: (value: string[] | boolean) => void
}

export function CheckboxQuestion({
  question,
  value,
  onChange,
}: CheckboxQuestionProps) {
  const options = getQuestionOptions(question)

  // Handle consent as boolean
  if (question.type === "consent") {
    const boolValue = value === true || value === "true"
    return (
      <div className="flex items-center space-x-2">
        <Checkbox
          id={`question-${question.id}`}
          checked={boolValue}
          onCheckedChange={(checked) => onChange(checked === true)}
        />
        <Label htmlFor={`question-${question.id}`} className="cursor-pointer">
          {question.title || question.text_prompt || "I agree to the terms"}
        </Label>
      </div>
    )
  }

  // Handle multiple selection
  const selectedValues = Array.isArray(value) ? value : value ? [value] : []

  const handleChange = (optionKey: string, checked: boolean) => {
    if (checked) {
      onChange([...selectedValues, optionKey])
    } else {
      onChange(selectedValues.filter((v) => v !== optionKey))
    }
  }

  return (
    <div className="space-y-3">
      {options.map((option) => (
        <div key={option.key} className="flex items-center space-x-2">
          <Checkbox
            id={`option-${question.id}-${option.key}`}
            checked={selectedValues.includes(option.key)}
            onCheckedChange={(checked) => handleChange(option.key, checked === true)}
          />
          <Label htmlFor={`option-${question.id}-${option.key}`} className="cursor-pointer">
            {option.label}
          </Label>
        </div>
      ))}
    </div>
  )
}

