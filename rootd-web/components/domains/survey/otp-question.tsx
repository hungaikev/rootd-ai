"use client"

import { Input } from "@/components/ui/input"
import type { Question } from "@/types/question"

interface OTPQuestionProps {
  question: Question
  value?: any
  onChange: (value: string) => void
}

export function OTPQuestion({
  question,
  value,
  onChange,
}: OTPQuestionProps) {
  const otpLength = 6 // Default OTP length, could come from config
  const otpValue = (value || "").toString().slice(0, otpLength)

  return (
    <div className="space-y-2">
      <Input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={otpLength}
        value={otpValue}
        onChange={(e) => {
          const val = e.target.value.replace(/\D/g, "").slice(0, otpLength)
          onChange(val)
        }}
        placeholder={question.placeholder || "Enter OTP code"}
        className="w-full text-center text-2xl tracking-widest font-mono"
      />
      <p className="text-sm text-muted-foreground text-center">
        Enter {otpLength}-digit code
      </p>
    </div>
  )
}

