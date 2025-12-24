package domain

import (
	"time"

	"github.com/google/uuid"
)

type JobType string

const (
	JobTypeCreateProject JobType = "create_project"
	JobTypeOptimizeQuestions JobType = "optimize_questions"
)

type JobStatus string

const (
	JobStatusPending   JobStatus = "pending"
	JobStatusProcessing JobStatus = "processing"
	JobStatusCompleted JobStatus = "completed"
	JobStatusFailed    JobStatus = "failed"
)

type AIJob struct {
	ID        uuid.UUID              `json:"id"`
	Type      JobType                 `json:"type"`
	Status    JobStatus               `json:"status"`
	OrgID     uuid.UUID               `json:"org_id"`
	UserID    uuid.UUID               `json:"user_id"`
	Input     map[string]interface{}   `json:"input"`
	Output    map[string]interface{}   `json:"output,omitempty"`
	Error     *string                 `json:"error,omitempty"`
	CreatedAt time.Time               `json:"created_at"`
	UpdatedAt time.Time               `json:"updated_at"`
	CompletedAt *time.Time            `json:"completed_at,omitempty"`
}

type CreateProjectJobInput struct {
	Goal      string `json:"goal"`
	SourceURL string `json:"source_url,omitempty"`
}

type CreateProjectJobOutput struct {
	ProjectID    uuid.UUID `json:"project_id"`
	ExperienceID uuid.UUID `json:"experience_id"`
}

