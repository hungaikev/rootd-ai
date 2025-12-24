package service

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type ExperienceService struct {
	experienceRepo repository.ExperienceRepository
	projectRepo    repository.ProjectRepository
}

func NewExperienceService(
	experienceRepo repository.ExperienceRepository,
	projectRepo repository.ProjectRepository,
) *ExperienceService {
	return &ExperienceService{
		experienceRepo: experienceRepo,
		projectRepo:    projectRepo,
	}
}

// CreateExperience creates a new experience with full support for new fields
func (s *ExperienceService) CreateExperience(
	ctx context.Context,
	projectID uuid.UUID,
	orgID uuid.UUID,
	expType domain.ExperienceType,
	isConversational bool,
) (*domain.Experience, error) {
	// Verify project exists and belongs to org
	project, err := s.projectRepo.GetByID(ctx, projectID, orgID)
	if err != nil {
		return nil, err
	}
	if project == nil {
		return nil, errors.New("project not found")
	}

	// Generate short code
	shortCode, err := s.experienceRepo.GenerateShortCode(ctx)
	if err != nil {
		return nil, err
	}

	experience := &domain.Experience{
		ID:               uuid.New(),
		ProjectID:        projectID,
		Type:             expType,
		Title:            "",
		Description:      "",
		Status:           domain.ExperienceStatusDraft,
		SchemaVersion:    1,
		IsConversational: isConversational,
		ShortCode:        &shortCode,
		Settings:         nil, // Will be initialized with defaults if needed
		UIConfig:         make(map[string]interface{}),
		CreatedAt:        time.Now(),
		UpdatedAt:        time.Now(),
	}

	if err := s.experienceRepo.Create(ctx, experience); err != nil {
		return nil, err
	}

	return experience, nil
}

// CreateExperienceWithRequest creates an experience from a CreateExperienceRequest
func (s *ExperienceService) CreateExperienceWithRequest(
	ctx context.Context,
	orgID uuid.UUID,
	req *domain.CreateExperienceRequest,
) (*domain.Experience, error) {
	// Verify project exists and belongs to org
	project, err := s.projectRepo.GetByID(ctx, req.ProjectID, orgID)
	if err != nil {
		return nil, err
	}
	if project == nil {
		return nil, errors.New("project not found")
	}

	// Generate short code
	shortCode, err := s.experienceRepo.GenerateShortCode(ctx)
	if err != nil {
		return nil, err
	}

	experience := &domain.Experience{
		ID:               uuid.New(),
		ProjectID:        req.ProjectID,
		Type:             req.Type,
		Title:            req.Title,
		Description:      req.Description,
		Status:           domain.ExperienceStatusDraft,
		SchemaVersion:    1,
		IsConversational: req.IsConversational,
		ShortCode:        &shortCode,
		Settings:         req.Settings,
		UIConfig:         req.UIConfig,
		CreatedAt:        time.Now(),
		UpdatedAt:        time.Now(),
	}

	if experience.UIConfig == nil {
		experience.UIConfig = make(map[string]interface{})
	}

	if err := s.experienceRepo.Create(ctx, experience); err != nil {
		return nil, err
	}

	return experience, nil
}

func (s *ExperienceService) GetExperience(ctx context.Context, id uuid.UUID) (*domain.Experience, error) {
	experience, err := s.experienceRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if experience == nil {
		return nil, errors.New("experience not found")
	}
	return experience, nil
}

func (s *ExperienceService) GetExperienceByShortCode(ctx context.Context, shortCode string) (*domain.Experience, error) {
	experience, err := s.experienceRepo.GetByShortCode(ctx, shortCode)
	if err != nil {
		return nil, err
	}
	if experience == nil {
		return nil, errors.New("experience not found")
	}
	return experience, nil
}

func (s *ExperienceService) ListExperiences(ctx context.Context, projectID uuid.UUID) ([]domain.Experience, error) {
	return s.experienceRepo.GetByProjectID(ctx, projectID)
}

func (s *ExperienceService) UpdateExperience(ctx context.Context, experience *domain.Experience) error {
	experience.UpdatedAt = time.Now()
	return s.experienceRepo.Update(ctx, experience)
}

// UpdateExperienceWithRequest updates an experience from an UpdateExperienceRequest
func (s *ExperienceService) UpdateExperienceWithRequest(
	ctx context.Context,
	experienceID uuid.UUID,
	req *domain.UpdateExperienceRequest,
) (*domain.Experience, error) {
	// Get existing experience
	experience, err := s.experienceRepo.GetByID(ctx, experienceID)
	if err != nil {
		return nil, err
	}
	if experience == nil {
		return nil, errors.New("experience not found")
	}

	// Apply updates
	if req.Title != nil {
		experience.Title = *req.Title
	}
	if req.Description != nil {
		experience.Description = *req.Description
	}
	if req.Status != nil {
		experience.Status = *req.Status
		// Set timestamps based on status changes
		now := time.Now()
		if *req.Status == domain.ExperienceStatusPublished && experience.PublishedAt == nil {
			experience.PublishedAt = &now
		}
		if *req.Status == domain.ExperienceStatusArchived && experience.ArchivedAt == nil {
			experience.ArchivedAt = &now
		}
		if *req.Status == domain.ExperienceStatusClosed && experience.ClosedAt == nil {
			experience.ClosedAt = &now
		}
	}
	if req.IsConversational != nil {
		experience.IsConversational = *req.IsConversational
	}
	if req.Settings != nil {
		experience.Settings = req.Settings
	}
	if req.UIConfig != nil {
		experience.UIConfig = req.UIConfig
	}

	experience.UpdatedAt = time.Now()

	if err := s.experienceRepo.Update(ctx, experience); err != nil {
		return nil, err
	}

	return experience, nil
}

func (s *ExperienceService) DeleteExperience(ctx context.Context, id uuid.UUID) error {
	return s.experienceRepo.Delete(ctx, id)
}

