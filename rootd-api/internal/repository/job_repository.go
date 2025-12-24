package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type JobRepository interface {
	Create(ctx context.Context, job *domain.AIJob) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.AIJob, error)
	Update(ctx context.Context, job *domain.AIJob) error
	GetPendingJobs(ctx context.Context) ([]domain.AIJob, error)
}

