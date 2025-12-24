"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Trash2 } from "lucide-react"
import type { Question } from "@/types/question"
import { QuestionRenderer } from "./question-renderer"

interface RepeaterQuestionProps {
  question: Question
  value?: any
  onChange: (value: any[]) => void
  nestedQuestions?: Question[]
}

export function RepeaterQuestion({
  question,
  value,
  onChange,
  nestedQuestions = [],
}: RepeaterQuestionProps) {
  const items = Array.isArray(value) ? value : []

  const addItem = () => {
    const newItem: Record<string, any> = {}
    nestedQuestions.forEach((q) => {
      newItem[q.id] = q.default_value || null
    })
    onChange([...items, newItem])
  }

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, fieldId: string, fieldValue: any) => {
    const updated = [...items]
    updated[index] = { ...updated[index], [fieldId]: fieldValue }
    onChange(updated)
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={index} className="p-4 border rounded-md space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium">Item {index + 1}</h4>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeItem(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          {nestedQuestions.length > 0 ? (
            <div className="space-y-4">
              {nestedQuestions.map((nestedQ) => (
                <div key={nestedQ.id}>
                  <QuestionRenderer
                    question={nestedQ}
                    value={item[nestedQ.id]}
                    onChange={(val) => updateItem(index, nestedQ.id, val)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No fields configured for this repeater
            </p>
          )}
        </div>
      ))}
      <Button type="button" variant="outline" onClick={addItem}>
        <Plus className="h-4 w-4 mr-2" />
        Add Item
      </Button>
    </div>
  )
}

