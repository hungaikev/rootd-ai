"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"

interface GeoPointQuestionProps {
  question: Question
  value?: any
  onChange: (value: { lat: number; lng: number }) => void
}

export function GeoPointQuestion({
  question,
  value,
  onChange,
}: GeoPointQuestionProps) {
  const geoValue = typeof value === "object" && value !== null 
    ? { lat: value.lat || 0, lng: value.lng || 0 }
    : { lat: 0, lng: 0 }

  const handleLatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const lat = parseFloat(e.target.value) || 0
    onChange({ ...geoValue, lat })
  }

  const handleLngChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const lng = parseFloat(e.target.value) || 0
    onChange({ ...geoValue, lng })
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor={`lat-${question.id}`} className="mb-2 block">
          Latitude
        </Label>
        <Input
          id={`lat-${question.id}`}
          type="number"
          step="any"
          value={geoValue.lat || ""}
          onChange={handleLatChange}
          placeholder="e.g., 40.7128"
          className="w-full"
        />
      </div>
      <div>
        <Label htmlFor={`lng-${question.id}`} className="mb-2 block">
          Longitude
        </Label>
        <Input
          id={`lng-${question.id}`}
          type="number"
          step="any"
          value={geoValue.lng || ""}
          onChange={handleLngChange}
          placeholder="e.g., -74.0060"
          className="w-full"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Or use your device location (if available)
      </p>
    </div>
  )
}

