"use client"

import { Input } from "@/components/ui/input"
import type { Question } from "@/types/question"

interface DatePickerQuestionProps {
  question: Question
  value?: any
  onChange: (value: string | { start: string; end: string }) => void
}

export function DatePickerQuestion({
  question,
  value,
  onChange,
}: DatePickerQuestionProps) {
  // Handle date_range type
  if (question.type === "date_range") {
    const rangeValue = typeof value === "object" && value !== null ? value : { start: "", end: "" }
    
    return (
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Start Date</label>
          <Input
            type="date"
            value={rangeValue.start || ""}
            onChange={(e) => onChange({ ...rangeValue, start: e.target.value })}
            className="w-full"
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">End Date</label>
          <Input
            type="date"
            value={rangeValue.end || ""}
            onChange={(e) => onChange({ ...rangeValue, end: e.target.value })}
            className="w-full"
          />
        </div>
      </div>
    )
  }

  // Handle datetime, time, date types
  let inputType = "date"
  if (question.type === "datetime" || question.type === "date_time") {
    inputType = "datetime-local"
  } else if (question.type === "time" || question.type === "time_picker") {
    inputType = "time"
  }

  return (
    <Input
      type={inputType}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={question.placeholder}
      className="w-full"
    />
  )
}

