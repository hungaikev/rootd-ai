"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { GripVertical, ArrowUp, ArrowDown } from "lucide-react"
import type { Question } from "@/types/question"

interface RankingQuestionProps {
  question: Question
  value?: any
  onChange: (value: string[]) => void
}

export function RankingQuestion({ question, value, onChange }: RankingQuestionProps) {
  const options = (question.options || []) as string[]
  const ranked = Array.isArray(value) ? value : []

  const moveUp = (index: number) => {
    if (index === 0) return
    const newRanked = [...ranked]
    ;[newRanked[index - 1], newRanked[index]] = [newRanked[index], newRanked[index - 1]]
    onChange(newRanked)
  }

  const moveDown = (index: number) => {
    if (index === ranked.length - 1) return
    const newRanked = [...ranked]
    ;[newRanked[index], newRanked[index + 1]] = [newRanked[index + 1], newRanked[index]]
    onChange(newRanked)
  }

  const addItem = (option: string) => {
    if (!ranked.includes(option)) {
      onChange([...ranked, option])
    }
  }

  const removeItem = (option: string) => {
    onChange(ranked.filter((item) => item !== option))
  }

  const unranked = options.filter((opt) => !ranked.includes(opt))

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-sm font-medium">Ranked Items</Label>
        {ranked.length === 0 ? (
          <p className="text-sm text-muted-foreground">No items ranked yet</p>
        ) : (
          <div className="space-y-2">
            {ranked.map((item, index) => (
              <div
                key={item}
                className="flex items-center gap-2 p-2 border rounded-md bg-card"
              >
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <span className="flex-1">{item}</span>
                <span className="text-sm text-muted-foreground">#{index + 1}</span>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => moveUp(index)}
                    disabled={index === 0}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => moveDown(index)}
                    disabled={index === ranked.length - 1}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {unranked.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Available Items</Label>
          <div className="flex flex-wrap gap-2">
            {unranked.map((option) => (
              <Button
                key={option}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addItem(option)}
              >
                + {option}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

