package domain

import (
	"time"

	"github.com/google/uuid"
)

type Response struct {
	ID           uuid.UUID              `json:"id"`
	ExperienceID uuid.UUID              `json:"experience_id"`
	RespondentID *uuid.UUID              `json:"respondent_id,omitempty"`
	StartedAt    time.Time              `json:"started_at"`
	CompletedAt  *time.Time             `json:"completed_at,omitempty"`
	Metadata     map[string]interface{} `json:"metadata"`
	Hash         *string                `json:"hash,omitempty"` // For Web3 verification
	CreatedAt    time.Time              `json:"created_at"`
}

type CreateResponseRequest struct {
	ExperienceID uuid.UUID              `json:"experience_id"`
	Metadata     map[string]interface{} `json:"metadata,omitempty"`
}

type SubmitAnswerRequest struct {
	QuestionID string      `json:"question_id"`
	Value      interface{} `json:"value"` // Can be string, number, or object
}

type SubmitAnswersRequest struct {
	Answers []SubmitAnswerRequest `json:"answers"`
}

type CompleteResponseRequest struct {
	Completed bool `json:"completed"`
}

