"use client"

import { Input } from "@/components/ui/input"
import type { Question } from "@/types/question"

interface NumberQuestionProps {
  question: Question
  value?: any
  onChange: (value: number) => void
}

export function NumberQuestion({ question, value, onChange }: NumberQuestionProps) {
  const getInputType = () => {
    if (question.type === "currency") return "number"
    if (question.type === "percentage") return "number"
    return "number"
  }

  const getPlaceholder = () => {
    if (question.type === "currency") return "$0.00"
    if (question.type === "percentage") return "0%"
    return "Enter a number"
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numValue = parseFloat(e.target.value)
    if (!isNaN(numValue)) {
      onChange(numValue)
    } else if (e.target.value === "") {
      onChange(0)
    }
  }

  return (
    <Input
      type={getInputType()}
      value={value || ""}
      onChange={handleChange}
      placeholder={getPlaceholder()}
      className="w-full"
      step={question.type === "currency" ? "0.01" : question.type === "percentage" ? "0.1" : "1"}
    />
  )
}

