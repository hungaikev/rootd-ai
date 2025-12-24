"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Filter, X, Plus, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export type FilterCondition = {
  id: string
  field: string
  operator: string
  value: string
  nested?: FilterCondition[]
}

export type FilterGroup = {
  id: string
  conditions: FilterCondition[]
  operator: "AND" | "OR"
}

interface AdvancedFilterProps {
  filters: FilterGroup[]
  onFiltersChange: (filters: FilterGroup[]) => void
  availableFields: Array<{ value: string; label: string; type: "text" | "number" | "date" | "rating" }>
}

export function AdvancedFilter({ filters, onFiltersChange, availableFields }: AdvancedFilterProps) {
  const [isOpen, setIsOpen] = useState(false)

  const addFilterGroup = () => {
    const newGroup: FilterGroup = {
      id: `group-${Date.now()}`,
      conditions: [
        {
          id: `condition-${Date.now()}`,
          field: availableFields[0]?.value || "",
          operator: "is",
          value: "",
        },
      ],
      operator: "AND",
    }
    onFiltersChange([...filters, newGroup])
  }

  const removeFilterGroup = (groupId: string) => {
    onFiltersChange(filters.filter((g) => g.id !== groupId))
  }

  const addCondition = (groupId: string) => {
    const updated = filters.map((group) => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: [
            ...group.conditions,
            {
              id: `condition-${Date.now()}`,
              field: availableFields[0]?.value || "",
              operator: "is",
              value: "",
            },
          ],
        }
      }
      return group
    })
    onFiltersChange(updated)
  }

  const removeCondition = (groupId: string, conditionId: string) => {
    const updated = filters.map((group) => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: group.conditions.filter((c) => c.id !== conditionId),
        }
      }
      return group
    })
    onFiltersChange(updated)
  }

  const updateCondition = (groupId: string, conditionId: string, updates: Partial<FilterCondition>) => {
    const updated = filters.map((group) => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: group.conditions.map((c) =>
            c.id === conditionId ? { ...c, ...updates } : c
          ),
        }
      }
      return group
    })
    onFiltersChange(updated)
  }

  const updateGroupOperator = (groupId: string, operator: "AND" | "OR") => {
    const updated = filters.map((group) =>
      group.id === groupId ? { ...group, operator } : group
    )
    onFiltersChange(updated)
  }

  const getOperators = (fieldType: string) => {
    const field = availableFields.find((f) => f.value === fieldType)
    if (!field) return []

    switch (field.type) {
      case "number":
      case "rating":
        return [
          { value: "is", label: "is" },
          { value: "is_not", label: "is not" },
          { value: "higher_than", label: "Higher than" },
          { value: "lower_than", label: "Lower than" },
        ]
      case "date":
        return [
          { value: "is", label: "is" },
          { value: "is_before", label: "is before" },
          { value: "is_after", label: "is after" },
        ]
      default:
        return [
          { value: "is", label: "is" },
          { value: "is_not", label: "is not" },
          { value: "contains", label: "contains" },
          { value: "does_not_contain", label: "does not contain" },
        ]
    }
  }

  const activeFilterCount = filters.reduce((sum, group) => sum + group.conditions.length, 0)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant={activeFilterCount > 0 ? "default" : "outline"} size="sm">
          <Filter className="mr-2 h-4 w-4" />
          Filter
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-2">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[600px] p-0" align="start">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Filters</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {filters.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <p>No filters applied</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={addFilterGroup}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Filter
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filters.map((group, groupIndex) => (
                <div key={group.id} className="space-y-3">
                  {groupIndex > 0 && (
                    <div className="flex items-center gap-2">
                      <Separator className="flex-1" />
                      <Select
                        value={group.operator}
                        onValueChange={(value: "AND" | "OR") =>
                          updateGroupOperator(group.id, value)
                        }
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AND">AND</SelectItem>
                          <SelectItem value="OR">OR</SelectItem>
                        </SelectContent>
                      </Select>
                      <Separator className="flex-1" />
                    </div>
                  )}

                  <div className="space-y-2 border rounded-lg p-3 bg-muted/30">
                    {group.conditions.map((condition, conditionIndex) => (
                      <div key={condition.id} className="flex items-center gap-2">
                        {conditionIndex > 0 && (
                          <Select
                            value={group.operator}
                            onValueChange={(value: "AND" | "OR") =>
                              updateGroupOperator(group.id, value)
                            }
                          >
                            <SelectTrigger className="w-20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="AND">AND</SelectItem>
                              <SelectItem value="OR">OR</SelectItem>
                            </SelectContent>
                          </Select>
                        )}

                        <div className="flex items-center gap-2 flex-1">
                          <Select
                            value={condition.field}
                            onValueChange={(value) =>
                              updateCondition(group.id, condition.id, { field: value })
                            }
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue placeholder="Field" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableFields.map((field) => (
                                <SelectItem key={field.value} value={field.value}>
                                  {field.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <Select
                            value={condition.operator}
                            onValueChange={(value) =>
                              updateCondition(group.id, condition.id, { operator: value })
                            }
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue placeholder="Operator" />
                            </SelectTrigger>
                            <SelectContent>
                              {getOperators(condition.field).map((op) => (
                                <SelectItem key={op.value} value={op.value}>
                                  {op.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {condition.operator === "higher_than" || condition.operator === "lower_than" ? (
                            <Input
                              type="number"
                              placeholder="Value"
                              value={condition.value}
                              onChange={(e) =>
                                updateCondition(group.id, condition.id, { value: e.target.value })
                              }
                              className="w-32"
                            />
                          ) : (
                            <Input
                              placeholder="Value"
                              value={condition.value}
                              onChange={(e) =>
                                updateCondition(group.id, condition.id, { value: e.target.value })
                              }
                              className="flex-1"
                            />
                          )}

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeCondition(group.id, condition.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => addCondition(group.id)}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add nested filter
                    </Button>
                  </div>

                  <div className="flex items-center justify-between">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFilterGroup(group.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove Group
                    </Button>
                  </div>
                </div>
              ))}

              <Button
                variant="outline"
                size="sm"
                onClick={addFilterGroup}
                className="w-full"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add filter
              </Button>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => onFiltersChange([])}>
              Clear All
            </Button>
            <Button onClick={() => setIsOpen(false)}>Done</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

