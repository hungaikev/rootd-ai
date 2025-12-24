package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type ResponseRepository struct {
	db *pgxpool.Pool
}

func NewResponseRepository(db *pgxpool.Pool) *ResponseRepository {
	return &ResponseRepository{db: db}
}

func (r *ResponseRepository) Create(ctx context.Context, response *domain.Response) error {
	query := `
		INSERT INTO responses (id, experience_id, respondent_id, started_at, completed_at, metadata, hash, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
	`
	metadataJSON, _ := json.Marshal(response.Metadata)
	_, err := r.db.Exec(ctx, query,
		response.ID,
		response.ExperienceID,
		response.RespondentID,
		response.StartedAt,
		response.CompletedAt,
		metadataJSON,
		response.Hash,
		response.CreatedAt,
	)
	return err
}

func (r *ResponseRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Response, error) {
	query := `
		SELECT id, experience_id, respondent_id, started_at, completed_at, metadata, hash, created_at
		FROM responses
		WHERE id = $1
	`
	var response domain.Response
	var respondentID *uuid.UUID
	var completedAt *time.Time
	var metadataJSON []byte
	var hash *string
	var createdAt time.Time
	err := r.db.QueryRow(ctx, query, id).Scan(
		&response.ID,
		&response.ExperienceID,
		&respondentID,
		&response.StartedAt,
		&completedAt,
		&metadataJSON,
		&hash,
		&createdAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	response.RespondentID = respondentID
	response.CompletedAt = completedAt
	response.Hash = hash
	if len(metadataJSON) > 0 {
		json.Unmarshal(metadataJSON, &response.Metadata)
	}
	response.CreatedAt = createdAt
	return &response, nil
}

func (r *ResponseRepository) Update(ctx context.Context, response *domain.Response) error {
	query := `
		UPDATE responses
		SET completed_at = $1, metadata = $2, hash = $3
		WHERE id = $4
	`
	metadataJSON, _ := json.Marshal(response.Metadata)
	_, err := r.db.Exec(ctx, query,
		response.CompletedAt,
		metadataJSON,
		response.Hash,
		response.ID,
	)
	return err
}

func (r *ResponseRepository) GetByExperienceID(ctx context.Context, experienceID uuid.UUID) ([]domain.Response, error) {
	query := `
		SELECT id, experience_id, respondent_id, started_at, completed_at, metadata, hash, created_at
		FROM responses
		WHERE experience_id = $1
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, experienceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var responses []domain.Response
	for rows.Next() {
		var response domain.Response
		var respondentID *uuid.UUID
		var completedAt *time.Time
		var metadataJSON []byte
		var hash *string
		var createdAt time.Time
		if err := rows.Scan(
			&response.ID,
			&response.ExperienceID,
			&respondentID,
			&response.StartedAt,
			&completedAt,
			&metadataJSON,
			&hash,
			&createdAt,
		); err != nil {
			return nil, err
		}
		response.RespondentID = respondentID
		response.CompletedAt = completedAt
		response.Hash = hash
		if len(metadataJSON) > 0 {
			json.Unmarshal(metadataJSON, &response.Metadata)
		}
		response.CreatedAt = createdAt
		responses = append(responses, response)
	}
	return responses, rows.Err()
}

func (r *ResponseRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM responses WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

