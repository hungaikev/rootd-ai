package service

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type OrganizationService struct {
	orgRepo     repository.OrganizationRepository
	userRepo    repository.UserRepository
	authService *AuthService
}

func NewOrganizationService(
	orgRepo repository.OrganizationRepository,
	userRepo repository.UserRepository,
	authService *AuthService,
) *OrganizationService {
	return &OrganizationService{
		orgRepo:     orgRepo,
		userRepo:    userRepo,
		authService: authService,
	}
}

// GetCurrentOrg returns the organization from the auth context
func (s *OrganizationService) GetCurrentOrg(ctx context.Context, authCtx *domain.AuthContext) (*domain.Organization, error) {
	org, err := s.orgRepo.GetByID(ctx, authCtx.OrgID)
	if err != nil {
		return nil, err
	}
	if org == nil {
		return nil, errors.New("organization not found")
	}
	return org, nil
}

// GetUserOrganizations returns all organizations the user belongs to
func (s *OrganizationService) GetUserOrganizations(ctx context.Context, userID uuid.UUID) ([]domain.Organization, error) {
	return s.orgRepo.GetByUserID(ctx, userID)
}

// SwitchOrganization generates a new token for the user with the specified organization
func (s *OrganizationService) SwitchOrganization(ctx context.Context, userID uuid.UUID, newOrgID uuid.UUID) (string, error) {
	// Verify user belongs to this organization
	orgs, err := s.userRepo.GetUserOrganizations(ctx, userID)
	if err != nil {
		return "", err
	}

	var userRole domain.UserRole
	found := false
	for _, uo := range orgs {
		if uo.OrgID == newOrgID {
			userRole = uo.Role
			found = true
			break
		}
	}

	if !found {
		return "", errors.New("user does not belong to this organization")
	}

	// Generate new token with new org context
	token, err := s.authService.GenerateToken(userID, newOrgID, userRole)
	if err != nil {
		return "", err
	}

	return token, nil
}

