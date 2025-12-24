"use client"

import { Input } from "@/components/ui/input"
import type { Question } from "@/types/question"

interface TableQuestionProps {
  question: Question
  value?: any
  onChange: (value: Record<string, Record<string, string>>) => void
}

export function TableQuestion({
  question,
  value,
  onChange,
}: TableQuestionProps) {
  // Table questions have rows and columns
  // For now, we'll create a simple editable table
  const rows = question.config && typeof question.config === "object" && "rows" in question.config
    ? (question.config as any).rows || []
    : []
  const columns = question.config && typeof question.config === "object" && "columns" in question.config
    ? (question.config as any).columns || []
    : []

  const tableValue = typeof value === "object" && value !== null ? value : {}

  const handleCellChange = (rowKey: string, colKey: string, val: string) => {
    const rowData = tableValue[rowKey] || {}
    onChange({
      ...tableValue,
      [rowKey]: { ...rowData, [colKey]: val },
    })
  }

  if (rows.length === 0 || columns.length === 0) {
    return (
      <div className="p-4 border rounded-md bg-muted/50">
        <p className="text-sm text-muted-foreground">
          Table question configuration incomplete. Please configure rows and columns.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="text-left p-2 border-b"></th>
            {columns.map((col: { key: string; label: string }) => (
              <th key={col.key} className="text-left p-2 border-b">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row: { key: string; label: string }) => (
            <tr key={row.key}>
              <td className="p-2 border-b font-medium">{row.label}</td>
              {columns.map((col: { key: string; label: string }) => (
                <td key={col.key} className="p-2 border-b">
                  <Input
                    type="text"
                    value={tableValue[row.key]?.[col.key] || ""}
                    onChange={(e) => handleCellChange(row.key, col.key, e.target.value)}
                    className="w-full"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

