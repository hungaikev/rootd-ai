"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Question } from "@/types/question"
import { getQuestionOptions } from "@/lib/question-utils"

interface DropdownQuestionProps {
  question: Question
  value?: any
  onChange: (value: string) => void
}

export function DropdownQuestion({
  question,
  value,
  onChange,
}: DropdownQuestionProps) {
  const options = getQuestionOptions(question)

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={question.placeholder || "Select an option..."} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.key} value={option.key}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

