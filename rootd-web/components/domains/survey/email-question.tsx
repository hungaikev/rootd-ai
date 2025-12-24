"use client"

import { Input } from "@/components/ui/input"
import type { Question } from "@/types/question"

interface EmailQuestionProps {
  question: Question
  value?: any
  onChange: (value: string) => void
}

export function EmailQuestion({ question, value, onChange }: EmailQuestionProps) {
  return (
    <Input
      type="email"
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder="example@email.com"
      className="w-full"
    />
  )
}

