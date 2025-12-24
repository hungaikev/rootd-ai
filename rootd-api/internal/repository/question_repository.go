package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type QuestionRepository interface {
	Create(ctx context.Context, question *domain.Question) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Question, error)
	GetByExperienceID(ctx context.Context, experienceID uuid.UUID) ([]domain.Question, error)
	Update(ctx context.Context, question *domain.Question) error
	Delete(ctx context.Context, id uuid.UUID) error
	DeleteByExperienceID(ctx context.Context, experienceID uuid.UUID) error
	Reorder(ctx context.Context, experienceID uuid.UUID, questionIDs []uuid.UUID) error
}

