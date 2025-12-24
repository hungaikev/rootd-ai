package domain

import (
	"github.com/google/uuid"
)

type ProjectInsights struct {
	ProjectID          uuid.UUID         `json:"project_id"`
	TotalResponses     int               `json:"total_responses"`
	CompletedResponses int               `json:"completed_responses"`
	CompletionRate     float64           `json:"completion_rate"`
	ExperienceStats    []ExperienceStats `json:"experience_stats"`
}

type ExperienceStats struct {
	ExperienceID       uuid.UUID       `json:"experience_id"`
	TotalResponses     int             `json:"total_responses"`
	CompletedResponses int             `json:"completed_responses"`
	QuestionStats      []QuestionStats `json:"question_stats"`
}

type QuestionStats struct {
	QuestionID    uuid.UUID      `json:"question_id"`
	QuestionText  string         `json:"question_text"`
	QuestionType  QuestionType   `json:"question_type"`
	TotalAnswers  int            `json:"total_answers"`
	OptionCounts  map[string]int `json:"option_counts,omitempty"`  // For multiple_choice
	AverageRating *float64       `json:"average_rating,omitempty"` // For rating
	TextAnswers   []string       `json:"text_answers,omitempty"`   // For text questions (limited)
}
