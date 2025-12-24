package service

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type JobService struct {
	jobRepo      repository.JobRepository
	aiService    *AIService
	projectService *ProjectService
}

func NewJobService(
	jobRepo repository.JobRepository,
	aiService *AIService,
	projectService *ProjectService,
) *JobService {
	return &JobService{
		jobRepo:        jobRepo,
		aiService:      aiService,
		projectService: projectService,
	}
}

func (s *JobService) CreateJob(ctx context.Context, jobType domain.JobType, orgID, userID uuid.UUID, input map[string]interface{}) (*domain.AIJob, error) {
	job := &domain.AIJob{
		ID:        uuid.New(),
		Type:      jobType,
		Status:    domain.JobStatusPending,
		OrgID:     orgID,
		UserID:    userID,
		Input:     input,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	if err := s.jobRepo.Create(ctx, job); err != nil {
		return nil, err
	}

	return job, nil
}

func (s *JobService) GetJob(ctx context.Context, id uuid.UUID) (*domain.AIJob, error) {
	job, err := s.jobRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if job == nil {
		return nil, errors.New("job not found")
	}
	return job, nil
}

func (s *JobService) ProcessJob(ctx context.Context, job *domain.AIJob) error {
	// Update status to processing
	job.Status = domain.JobStatusProcessing
	if err := s.jobRepo.Update(ctx, job); err != nil {
		return err
	}

	var output map[string]interface{}
	var err error

	switch job.Type {
	case domain.JobTypeCreateProject:
		output, err = s.processCreateProjectJob(ctx, job)
	default:
		err = errors.New("unknown job type")
	}

	if err != nil {
		errorMsg := err.Error()
		job.Status = domain.JobStatusFailed
		job.Error = &errorMsg
		job.UpdatedAt = time.Now()
		s.jobRepo.Update(ctx, job)
		return err
	}

	// Mark as completed
	now := time.Now()
	job.Status = domain.JobStatusCompleted
	job.Output = output
	job.CompletedAt = &now
	job.UpdatedAt = now

	return s.jobRepo.Update(ctx, job)
}

func (s *JobService) processCreateProjectJob(ctx context.Context, job *domain.AIJob) (map[string]interface{}, error) {
	// Parse input
	var input domain.CreateProjectJobInput
	inputJSON, _ := json.Marshal(job.Input)
	if err := json.Unmarshal(inputJSON, &input); err != nil {
		return nil, err
	}

	// Generate project using AI
	generated, err := s.aiService.GenerateProject(ctx, job.OrgID, input.Goal, input.SourceURL)
	if err != nil {
		return nil, err
	}

	// Create project, experience, and questions
	result, err := s.aiService.CreateProjectFromAI(ctx, job.OrgID, generated)
	if err != nil {
		return nil, err
	}

	// Return output in the expected format
	output := map[string]interface{}{
		"project_id":    result.ProjectID.String(),
		"experience_id": result.ExperienceID.String(),
	}
	return output, nil
}

