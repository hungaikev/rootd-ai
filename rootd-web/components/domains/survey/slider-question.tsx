"use client"

import { Slider } from "@/components/ui/slider"
import type { Question } from "@/types/question"

interface SliderQuestionProps {
  question: Question
  value?: any
  onChange: (value: number) => void
}

export function SliderQuestion({ question, value, onChange }: SliderQuestionProps) {
  // Default to 0-100 scale
  const min = (question.options?.[0] as number) || 0
  const max = (question.options?.[1] as number) || 100
  const currentValue = typeof value === "number" ? value : min

  return (
    <div className="space-y-2">
      <Slider
        value={[currentValue]}
        onValueChange={([val]) => onChange(val)}
        min={min}
        max={max}
        step={1}
        className="w-full"
      />
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{min}</span>
        <span className="font-medium">{currentValue}</span>
        <span>{max}</span>
      </div>
    </div>
  )
}

