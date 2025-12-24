"use client"

import type { Question } from "@/types/question"
import { QuestionRenderer } from "./question-renderer"

interface GroupQuestionProps {
  question: Question
  value?: any
  onChange: (value: any) => void
  nestedQuestions?: Question[]
}

export function GroupQuestion({
  question,
  value,
  onChange,
  nestedQuestions = [],
}: GroupQuestionProps) {
  // Group questions display nested questions
  // For now, we'll render a simple container
  // In a full implementation, nestedQuestions would come from question.config
  
  return (
    <div className="space-y-4 p-4 border rounded-md">
      <h4 className="font-semibold">{question.title || question.text_prompt}</h4>
      {question.description && (
        <p className="text-sm text-muted-foreground">{question.description}</p>
      )}
      {nestedQuestions.length > 0 ? (
        <div className="space-y-4 mt-4">
          {nestedQuestions.map((nestedQ) => (
            <div key={nestedQ.id}>
              <QuestionRenderer
                question={nestedQ}
                value={value?.[nestedQ.id]}
                onChange={(val) => onChange({ ...value, [nestedQ.id]: val })}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No nested questions configured
        </p>
      )}
    </div>
  )
}

