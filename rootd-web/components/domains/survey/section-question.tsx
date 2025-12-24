"use client"

import type { Question } from "@/types/question"

interface SectionQuestionProps {
  question: Question
  value?: any
  onChange: (value: any) => void
}

export function SectionQuestion({
  question,
  value,
  onChange,
}: SectionQuestionProps) {
  // Section questions are just visual separators
  // They don't collect data but provide structure
  
  return (
    <div className="py-6 border-b">
      <h3 className="text-lg font-semibold">{question.title || question.text_prompt}</h3>
      {question.description && (
        <p className="text-sm text-muted-foreground mt-2">{question.description}</p>
      )}
    </div>
  )
}

