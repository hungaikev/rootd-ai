package domain

import (
	"time"

	"github.com/google/uuid"
)

type Answer struct {
	ID          uuid.UUID `json:"id"`
	ResponseID  uuid.UUID `json:"response_id"`
	QuestionID  uuid.UUID `json:"question_id"`
	ValueText   *string   `json:"value_text,omitempty"`
	ValueNumber *float64  `json:"value_number,omitempty"`
	ValueJSON   interface{} `json:"value_json,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

