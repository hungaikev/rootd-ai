package domain

import (
	"time"

	"github.com/google/uuid"
)

type Respondent struct {
	ID                uuid.UUID `json:"id"`
	EmailHash         *string   `json:"email_hash,omitempty"`
	Web3WalletAddress *string   `json:"web3_wallet_address,omitempty"`
	TrustScore        float64   `json:"trust_score"`
	CreatedAt         time.Time `json:"created_at"`
}

