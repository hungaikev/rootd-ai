"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Question } from "@/types/question"

interface PaymentQuestionProps {
  question: Question
  value?: any
  onChange: (value: Record<string, any>) => void
}

export function PaymentQuestion({
  question,
  value,
  onChange,
}: PaymentQuestionProps) {
  const paymentValue = typeof value === "object" && value !== null ? value : {
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    name: "",
  }

  const handleChange = (field: string, val: string) => {
    onChange({ ...paymentValue, [field]: val })
  }

  return (
    <div className="space-y-4 p-4 border rounded-md bg-muted/50">
      <div>
        <Label htmlFor={`card-name-${question.id}`} className="mb-2 block">
          Cardholder Name
        </Label>
        <Input
          id={`card-name-${question.id}`}
          type="text"
          value={paymentValue.name || ""}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="John Doe"
          className="w-full"
        />
      </div>
      <div>
        <Label htmlFor={`card-number-${question.id}`} className="mb-2 block">
          Card Number
        </Label>
        <Input
          id={`card-number-${question.id}`}
          type="text"
          value={paymentValue.cardNumber || ""}
          onChange={(e) => handleChange("cardNumber", e.target.value.replace(/\D/g, "").slice(0, 16))}
          placeholder="1234 5678 9012 3456"
          maxLength={16}
          className="w-full"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor={`expiry-${question.id}`} className="mb-2 block">
            Expiry Date
          </Label>
          <Input
            id={`expiry-${question.id}`}
            type="text"
            value={paymentValue.expiryDate || ""}
            onChange={(e) => handleChange("expiryDate", e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="MM/YY"
            maxLength={4}
            className="w-full"
          />
        </div>
        <div>
          <Label htmlFor={`cvv-${question.id}`} className="mb-2 block">
            CVV
          </Label>
          <Input
            id={`cvv-${question.id}`}
            type="text"
            value={paymentValue.cvv || ""}
            onChange={(e) => handleChange("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="123"
            maxLength={4}
            className="w-full"
          />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Note: This is a demo. No actual payment processing occurs.
      </p>
    </div>
  )
}

