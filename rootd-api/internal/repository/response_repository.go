package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type ResponseRepository interface {
	Create(ctx context.Context, response *domain.Response) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Response, error)
	Update(ctx context.Context, response *domain.Response) error
	Delete(ctx context.Context, id uuid.UUID) error
	GetByExperienceID(ctx context.Context, experienceID uuid.UUID) ([]domain.Response, error)
}

type AnswerRepository interface {
	Create(ctx context.Context, answer *domain.Answer) error
	GetByResponseID(ctx context.Context, responseID uuid.UUID) ([]domain.Answer, error)
	GetByQuestionID(ctx context.Context, questionID uuid.UUID) ([]domain.Answer, error)
}

type RespondentRepository interface {
	Create(ctx context.Context, respondent *domain.Respondent) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Respondent, error)
}

