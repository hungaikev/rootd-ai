package service

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type ProjectService struct {
	projectRepo repository.ProjectRepository
}

func NewProjectService(projectRepo repository.ProjectRepository) *ProjectService {
	return &ProjectService{
		projectRepo: projectRepo,
	}
}

func (s *ProjectService) CreateProject(ctx context.Context, orgID uuid.UUID, name string, goalDescription string) (*domain.Project, error) {
	project := &domain.Project{
		ID:             uuid.New(),
		OrgID:          orgID,
		Name:           name,
		GoalDescription: goalDescription,
		Status:         domain.ProjectStatusDraft,
		CreatedAt:      time.Now(),
		UpdatedAt:      time.Now(),
	}

	if err := s.projectRepo.Create(ctx, project); err != nil {
		return nil, err
	}

	return project, nil
}

func (s *ProjectService) GetProject(ctx context.Context, id uuid.UUID, orgID uuid.UUID) (*domain.Project, error) {
	project, err := s.projectRepo.GetByID(ctx, id, orgID)
	if err != nil {
		return nil, err
	}
	if project == nil {
		return nil, errors.New("project not found")
	}
	return project, nil
}

func (s *ProjectService) ListProjects(ctx context.Context, orgID uuid.UUID) ([]domain.Project, error) {
	return s.projectRepo.GetByOrgID(ctx, orgID)
}

func (s *ProjectService) UpdateProject(ctx context.Context, project *domain.Project, orgID uuid.UUID) error {
	// Verify project belongs to org
	existing, err := s.projectRepo.GetByID(ctx, project.ID, orgID)
	if err != nil {
		return err
	}
	if existing == nil {
		return errors.New("project not found")
	}

	project.OrgID = orgID // Ensure org_id matches
	project.UpdatedAt = time.Now()
	return s.projectRepo.Update(ctx, project)
}

func (s *ProjectService) DeleteProject(ctx context.Context, id uuid.UUID, orgID uuid.UUID) error {
	// Verify project exists and belongs to org
	existing, err := s.projectRepo.GetByID(ctx, id, orgID)
	if err != nil {
		return err
	}
	if existing == nil {
		return errors.New("project not found")
	}

	return s.projectRepo.Delete(ctx, id, orgID)
}

