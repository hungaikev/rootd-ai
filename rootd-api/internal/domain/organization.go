package domain

import (
	"time"

	"github.com/google/uuid"
)

type Organization struct {
	ID          uuid.UUID              `json:"id"`
	Name        string                 `json:"name"`
	BillingPlan string                 `json:"billing_plan"`
	Settings    map[string]interface{} `json:"settings"`
	CreatedAt   time.Time              `json:"created_at"`
	UpdatedAt   time.Time              `json:"updated_at"`
}

