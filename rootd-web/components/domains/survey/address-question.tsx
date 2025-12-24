"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"

interface AddressQuestionProps {
  question: Question
  value?: any
  onChange: (value: Record<string, string>) => void
}

export function AddressQuestion({ question, value, onChange }: AddressQuestionProps) {
  const address = value || {
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "",
  }

  const updateField = (field: string, val: string) => {
    onChange({ ...address, [field]: val })
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="street">Street Address</Label>
        <Input
          id="street"
          value={address.street || ""}
          onChange={(e) => updateField("street", e.target.value)}
          placeholder="123 Main St"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            value={address.city || ""}
            onChange={(e) => updateField("city", e.target.value)}
            placeholder="City"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State/Province</Label>
          <Input
            id="state"
            value={address.state || ""}
            onChange={(e) => updateField("state", e.target.value)}
            placeholder="State"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="zip">ZIP/Postal Code</Label>
          <Input
            id="zip"
            value={address.zip || ""}
            onChange={(e) => updateField("zip", e.target.value)}
            placeholder="12345"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input
            id="country"
            value={address.country || ""}
            onChange={(e) => updateField("country", e.target.value)}
            placeholder="Country"
          />
        </div>
      </div>
    </div>
  )
}

