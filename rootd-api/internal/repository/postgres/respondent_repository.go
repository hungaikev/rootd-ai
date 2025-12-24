package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type RespondentRepository struct {
	db *pgxpool.Pool
}

func NewRespondentRepository(db *pgxpool.Pool) *RespondentRepository {
	return &RespondentRepository{db: db}
}

func (r *RespondentRepository) Create(ctx context.Context, respondent *domain.Respondent) error {
	query := `
		INSERT INTO respondents (id, email_hash, web3_wallet_address, trust_score, created_at)
		VALUES ($1, $2, $3, $4, $5)
	`
	_, err := r.db.Exec(ctx, query,
		respondent.ID,
		respondent.EmailHash,
		respondent.Web3WalletAddress,
		respondent.TrustScore,
		respondent.CreatedAt,
	)
	return err
}

func (r *RespondentRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Respondent, error) {
	query := `
		SELECT id, email_hash, web3_wallet_address, trust_score, created_at
		FROM respondents
		WHERE id = $1
	`
	var respondent domain.Respondent
	var emailHash, web3WalletAddress *string
	var createdAt time.Time
	err := r.db.QueryRow(ctx, query, id).Scan(
		&respondent.ID,
		&emailHash,
		&web3WalletAddress,
		&respondent.TrustScore,
		&createdAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	respondent.EmailHash = emailHash
	respondent.Web3WalletAddress = web3WalletAddress
	respondent.CreatedAt = createdAt
	return &respondent, nil
}

