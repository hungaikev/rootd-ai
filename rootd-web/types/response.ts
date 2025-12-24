export interface Response {
  id: string
  experience_id: string
  respondent_id?: string
  started_at: string
  completed_at?: string
  metadata: Record<string, any>
  hash?: string
  created_at: string
}

export interface CreateResponseRequest {
  experience_id: string
  metadata?: Record<string, any>
}

export interface Answer {
  question_id: string
  value: string | number | any
}

export interface SubmitAnswersRequest {
  answers: Answer[]
}

