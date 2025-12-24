"use client"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"

interface YesNoQuestionProps {
  question: Question
  value?: any
  onChange: (value: string) => void
}

export function YesNoQuestion({ question, value, onChange }: YesNoQuestionProps) {
  const options = question.type === "yes_no" ? ["Yes", "No"] : ["True", "False"]

  return (
    <RadioGroup value={value} onValueChange={onChange}>
      {options.map((option, index) => (
        <div key={index} className="flex items-center space-x-2">
          <RadioGroupItem value={option.toLowerCase()} id={`option-${index}`} />
          <Label htmlFor={`option-${index}`} className="cursor-pointer">
            {option}
          </Label>
        </div>
      ))}
    </RadioGroup>
  )
}

