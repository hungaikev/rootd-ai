package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type ProjectRepository interface {
	Create(ctx context.Context, project *domain.Project) error
	GetByID(ctx context.Context, id uuid.UUID, orgID uuid.UUID) (*domain.Project, error)
	GetByOrgID(ctx context.Context, orgID uuid.UUID) ([]domain.Project, error)
	Update(ctx context.Context, project *domain.Project) error
	Delete(ctx context.Context, id uuid.UUID, orgID uuid.UUID) error
}

