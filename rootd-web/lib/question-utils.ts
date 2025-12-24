import type { Question, Option } from "@/types/question"

/**
 * Extracts options from a question, handling both legacy string[] format
 * and new Option[] format
 */
export function getQuestionOptions(question: Question): Array<{ key: string; label: string }> {
  if (!question.options) return []

  // Handle new Option[] format
  if (Array.isArray(question.options) && question.options.length > 0) {
    const firstOption = question.options[0]
    if (typeof firstOption === "object" && firstOption !== null && "key" in firstOption) {
      // New format: Option[]
      return (question.options as Option[])
        .filter((opt) => !opt.disabled)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((opt) => ({
          key: opt.key,
          label: opt.label || opt.key,
        }))
    }
  }

  // Handle legacy string[] format
  if (Array.isArray(question.options)) {
    return question.options
      .filter((opt) => typeof opt === "string")
      .map((opt, index) => ({
        key: String(opt),
        label: String(opt),
      }))
  }

  return []
}

/**
 * Gets the display text for a question (title or text_prompt)
 */
export function getQuestionText(question: Question): string {
  return question.title || question.text_prompt || "Untitled Question"
}

/**
 * Gets the description for a question
 */
export function getQuestionDescription(question: Question): string | undefined {
  return question.description
}

/**
 * Checks if a question has a valid answer
 */
export function hasValidAnswer(question: Question, value: any): boolean {
  // Hidden and section questions don't require answers
  if (question.type === "hidden" || question.type === "section") {
    return true
  }

  // For required questions, check if value exists
  if (question.required) {
    // Check for empty values
    if (value === undefined || value === null || value === "") {
      return false
    }

    // For array values (multi-select), check if it's not empty
    if (Array.isArray(value) && value.length === 0) {
      return false
    }

    // For object values (like date_range, geo_point), check if it has meaningful data
    if (typeof value === "object" && value !== null) {
      const keys = Object.keys(value)
      if (keys.length === 0) {
        return false
      }
      // Check if all values are empty
      const allEmpty = keys.every((key) => {
        const val = value[key]
        return val === undefined || val === null || val === ""
      })
      if (allEmpty) {
        return false
      }
    }
  }

  return true
}

