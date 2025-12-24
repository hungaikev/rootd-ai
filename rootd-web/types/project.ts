export type ProjectStatus = "draft" | "active" | "archived"

export interface Project {
  id: string
  org_id: string
  name: string
  goal_description: string | null
  status: ProjectStatus
  created_at: string
  updated_at: string
}

export interface CreateProjectRequest {
  name: string
  goal_description?: string
}

export interface UpdateProjectRequest {
  name?: string
  goal_description?: string
  status?: ProjectStatus
}

