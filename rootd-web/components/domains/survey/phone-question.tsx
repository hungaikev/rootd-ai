"use client"

import { Input } from "@/components/ui/input"
import type { Question } from "@/types/question"

interface PhoneQuestionProps {
  question: Question
  value?: any
  onChange: (value: string) => void
}

export function PhoneQuestion({ question, value, onChange }: PhoneQuestionProps) {
  return (
    <Input
      type="tel"
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder="+1 (555) 123-4567"
      className="w-full"
    />
  )
}

