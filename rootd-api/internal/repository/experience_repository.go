package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type ExperienceRepository interface {
	Create(ctx context.Context, experience *domain.Experience) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Experience, error)
	GetByProjectID(ctx context.Context, projectID uuid.UUID) ([]domain.Experience, error)
	GetByShortCode(ctx context.Context, shortCode string) (*domain.Experience, error)
	Update(ctx context.Context, experience *domain.Experience) error
	Delete(ctx context.Context, id uuid.UUID) error
	GenerateShortCode(ctx context.Context) (string, error)
}
