export interface ProjectInsights {
  project_id: string
  total_responses: number
  completed_responses: number
  completion_rate: number
  experience_stats: ExperienceStats[]
}

export interface ExperienceStats {
  experience_id: string
  total_responses: number
  completed_responses: number
  question_stats: QuestionStats[]
}

export interface QuestionStats {
  question_id: string
  question_text: string
  question_type: string
  total_answers: number
  option_counts?: Record<string, number>
  average_rating?: number
  text_answers?: string[]
}

