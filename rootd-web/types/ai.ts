export interface CreateProjectRequest {
  goal: string
  source_url?: string
}

export interface CreateProjectResponse {
  job_id: string
}

export type JobStatus = "pending" | "processing" | "completed" | "failed"

export interface AIJob {
  id: string
  type: string
  status: JobStatus
  org_id: string
  user_id: string
  input: Record<string, any>
  output?: Record<string, any>
  error?: string
  created_at: string
  updated_at: string
  completed_at?: string
}

export interface JobStatusResponse {
  job: AIJob
}

