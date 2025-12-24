package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type UserRepository interface {
	Create(ctx context.Context, user *domain.User) error
	GetByID(ctx context.Context, id uuid.UUID) (*domain.User, error)
	GetByEmail(ctx context.Context, email string) (*domain.User, error)
	AddToOrganization(ctx context.Context, userID, orgID uuid.UUID, role domain.UserRole) error
	GetUserOrganizations(ctx context.Context, userID uuid.UUID) ([]domain.UserOrganization, error)
	GetUserWithOrgs(ctx context.Context, userID uuid.UUID) (*domain.UserWithOrgs, error)
}

