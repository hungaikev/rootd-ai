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

type JobRepository struct {
	db *pgxpool.Pool
}

func NewJobRepository(db *pgxpool.Pool) *JobRepository {
	return &JobRepository{db: db}
}

func (r *JobRepository) Create(ctx context.Context, job *domain.AIJob) error {
	query := `
		INSERT INTO ai_jobs (id, type, status, org_id, user_id, input, output, error, created_at, updated_at, completed_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
	`
	inputJSON, _ := json.Marshal(job.Input)
	outputJSON, _ := json.Marshal(job.Output)
	_, err := r.db.Exec(ctx, query,
		job.ID,
		job.Type,
		job.Status,
		job.OrgID,
		job.UserID,
		inputJSON,
		outputJSON,
		job.Error,
		job.CreatedAt,
		job.UpdatedAt,
		job.CompletedAt,
	)
	return err
}

func (r *JobRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.AIJob, error) {
	query := `
		SELECT id, type, status, org_id, user_id, input, output, error, created_at, updated_at, completed_at
		FROM ai_jobs
		WHERE id = $1
	`
	var job domain.AIJob
	var inputJSON, outputJSON []byte
	var completedAt *time.Time
	var createdAt, updatedAt time.Time
	err := r.db.QueryRow(ctx, query, id).Scan(
		&job.ID,
		&job.Type,
		&job.Status,
		&job.OrgID,
		&job.UserID,
		&inputJSON,
		&outputJSON,
		&job.Error,
		&createdAt,
		&updatedAt,
		&completedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	if len(inputJSON) > 0 {
		json.Unmarshal(inputJSON, &job.Input)
	}
	if len(outputJSON) > 0 {
		json.Unmarshal(outputJSON, &job.Output)
	}
	job.CreatedAt = createdAt
	job.UpdatedAt = updatedAt
	job.CompletedAt = completedAt
	return &job, nil
}

func (r *JobRepository) Update(ctx context.Context, job *domain.AIJob) error {
	query := `
		UPDATE ai_jobs
		SET status = $1, output = $2, error = $3, updated_at = $4, completed_at = $5
		WHERE id = $6
	`
	outputJSON, _ := json.Marshal(job.Output)
	_, err := r.db.Exec(ctx, query,
		job.Status,
		outputJSON,
		job.Error,
		time.Now(),
		job.CompletedAt,
		job.ID,
	)
	return err
}

func (r *JobRepository) GetPendingJobs(ctx context.Context) ([]domain.AIJob, error) {
	query := `
		SELECT id, type, status, org_id, user_id, input, output, error, created_at, updated_at, completed_at
		FROM ai_jobs
		WHERE status = 'pending'
		ORDER BY created_at ASC
		LIMIT 10
	`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var jobs []domain.AIJob
	for rows.Next() {
		var job domain.AIJob
		var inputJSON, outputJSON []byte
		var completedAt *time.Time
		var createdAt, updatedAt time.Time
		if err := rows.Scan(
			&job.ID,
			&job.Type,
			&job.Status,
			&job.OrgID,
			&job.UserID,
			&inputJSON,
			&outputJSON,
			&job.Error,
			&createdAt,
			&updatedAt,
			&completedAt,
		); err != nil {
			return nil, err
		}
		if len(inputJSON) > 0 {
			json.Unmarshal(inputJSON, &job.Input)
		}
		if len(outputJSON) > 0 {
			json.Unmarshal(outputJSON, &job.Output)
		}
		job.CreatedAt = createdAt
		job.UpdatedAt = updatedAt
		job.CompletedAt = completedAt
		jobs = append(jobs, job)
	}
	return jobs, rows.Err()
}

