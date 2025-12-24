"use client"

import { Button } from "@/components/ui/button"
import { Upload } from "lucide-react"
import type { Question } from "@/types/question"

interface FileUploadQuestionProps {
  question: Question
  value?: any
  onChange: (value: File | File[] | null) => void
}

export function FileUploadQuestion({
  question,
  value,
  onChange,
}: FileUploadQuestionProps) {
  const isMultiple = question.type === "multi_select"
  const accept = question.type === "image_upload" ? "image/*" : "*/*"

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      if (isMultiple) {
        onChange(Array.from(files))
      } else {
        onChange(files[0])
      }
    } else {
      onChange(null)
    }
  }

  return (
    <div className="space-y-2">
      <input
        type="file"
        accept={accept}
        multiple={isMultiple}
        onChange={handleFileChange}
        className="hidden"
        id={`file-upload-${question.id}`}
      />
      <label htmlFor={`file-upload-${question.id}`}>
        <Button type="button" variant="outline" asChild>
          <span>
            <Upload className="mr-2 h-4 w-4" />
            {value ? "Change File" : "Choose File"}
          </span>
        </Button>
      </label>
      {value && (
        <div className="text-sm text-muted-foreground">
          {isMultiple && Array.isArray(value)
            ? `${value.length} file(s) selected`
            : value instanceof File
              ? value.name
              : "File selected"}
        </div>
      )}
    </div>
  )
}

