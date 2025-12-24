import type { ExperienceType } from "@/types/experience"

export const EXPERIENCE_TYPE_INFO: Record<
  ExperienceType,
  {
    label: string
    description: string
    useCases: string[]
    icon: string
    fields: {
      name: string
      label: string
      description: string
      type: "text" | "textarea" | "boolean" | "select"
      required: boolean
      options?: string[]
    }[]
  }
> = {
  SURVEY: {
    label: "Survey",
    description: "Collect structured feedback and responses from multiple respondents",
    useCases: [
      "Customer satisfaction surveys",
      "Market research",
      "Employee feedback",
      "Product feedback",
      "Event feedback",
    ],
    icon: "📊",
    fields: [
      {
        name: "is_conversational",
        label: "Conversational Mode",
        description: "Enable conversational flow for a more interactive experience",
        type: "boolean",
        required: false,
      },
    ],
  },
  FORM: {
    label: "Form",
    description: "Collect structured data and information from users",
    useCases: [
      "Registration forms",
      "Contact forms",
      "Application forms",
      "Data collection",
      "Lead generation",
    ],
    icon: "📝",
    fields: [
      {
        name: "is_conversational",
        label: "Conversational Mode",
        description: "Enable conversational flow for a more interactive experience",
        type: "boolean",
        required: false,
      },
    ],
  },
  INTERVIEW: {
    label: "Interview",
    description: "Conduct structured interviews with open-ended and follow-up questions",
    useCases: [
      "Job interviews",
      "User interviews",
      "Research interviews",
      "Exit interviews",
      "Qualitative research",
    ],
    icon: "🎤",
    fields: [
      {
        name: "is_conversational",
        label: "Conversational Mode",
        description: "Enable conversational flow for dynamic follow-up questions",
        type: "boolean",
        required: true,
      },
    ],
  },
  POLL: {
    label: "Poll",
    description: "Quick single-question polls for instant feedback",
    useCases: [
      "Quick votes",
      "Opinion polls",
      "Decision making",
      "Team polls",
      "Event planning",
    ],
    icon: "🗳️",
    fields: [
      {
        name: "is_conversational",
        label: "Conversational Mode",
        description: "Enable conversational flow for a more interactive experience",
        type: "boolean",
        required: false,
      },
    ],
  },
}

export const EXPERIENCE_TYPES: ExperienceType[] = [
  "SURVEY",
  "FORM",
  "INTERVIEW",
  "POLL",
]

