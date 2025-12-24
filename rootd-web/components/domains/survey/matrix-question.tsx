"use client"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"
import { getQuestionOptions } from "@/lib/question-utils"

interface MatrixQuestionProps {
  question: Question
  value?: any
  onChange: (value: Record<string, string>) => void
}

export function MatrixQuestion({
  question,
  value,
  onChange,
}: MatrixQuestionProps) {
  // Matrix questions have rows (questions) and columns (options)
  // For now, we'll use options as columns and create a simple matrix
  const columns = getQuestionOptions(question)
  const rows = question.config && typeof question.config === "object" && "rows" in question.config
    ? (question.config as any).rows || []
    : []

  const matrixValue = typeof value === "object" && value !== null ? value : {}

  const handleChange = (rowKey: string, columnKey: string) => {
    onChange({ ...matrixValue, [rowKey]: columnKey })
  }

  if (rows.length === 0) {
    return (
      <div className="p-4 border rounded-md bg-muted/50">
        <p className="text-sm text-muted-foreground">
          Matrix question configuration incomplete. Please configure rows and columns.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4 overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="text-left p-2 border-b"></th>
            {columns.map((col) => (
              <th key={col.key} className="text-center p-2 border-b">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row: { key: string; label: string }) => (
            <tr key={row.key}>
              <td className="p-2 border-b font-medium">{row.label}</td>
              {columns.map((col) => (
                <td key={col.key} className="p-2 border-b text-center">
                  <RadioGroup
                    value={matrixValue[row.key] || ""}
                    onValueChange={(val) => handleChange(row.key, val)}
                  >
                    <RadioGroupItem value={col.key} id={`${row.key}-${col.key}`} />
                  </RadioGroup>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

