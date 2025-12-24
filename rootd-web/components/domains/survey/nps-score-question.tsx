"use client"

import { Button } from "@/components/ui/button"
import type { Question } from "@/types/question"

interface NPSScoreQuestionProps {
  question: Question
  value?: any
  onChange: (value: number) => void
}

export function NPSScoreQuestion({ question, value, onChange }: NPSScoreQuestionProps) {
  const scale = Array.from({ length: 11 }, (_, i) => i) // 0-10

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {scale.map((score) => (
          <Button
            key={score}
            type="button"
            variant={value === score ? "default" : "outline"}
            onClick={() => onChange(score)}
            className="h-10 w-10"
          >
            {score}
          </Button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Not at all likely</span>
        <span>Extremely likely</span>
      </div>
    </div>
  )
}

