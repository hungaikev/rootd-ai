package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type QuestionService struct {
	questionRepo   repository.QuestionRepository
	experienceRepo repository.ExperienceRepository
}

func NewQuestionService(
	questionRepo repository.QuestionRepository,
	experienceRepo repository.ExperienceRepository,
) *QuestionService {
	return &QuestionService{
		questionRepo:   questionRepo,
		experienceRepo: experienceRepo,
	}
}

// CreateQuestion creates a new question with full support for new fields
// This method accepts a Question struct directly for maximum flexibility
func (s *QuestionService) CreateQuestion(
	ctx context.Context,
	experienceID uuid.UUID,
	question *domain.Question,
) (*domain.Question, error) {
	// Verify experience exists
	experience, err := s.experienceRepo.GetByID(ctx, experienceID)
	if err != nil {
		return nil, err
	}
	if experience == nil {
		return nil, errors.New("experience not found")
	}

	// Set defaults
	if question.ID == uuid.Nil {
		question.ID = uuid.New()
	}
	if question.Title == "" && question.TextPrompt != "" {
		question.Title = question.TextPrompt
	}
	if question.Order == 0 && question.DisplayOrder > 0 {
		question.Order = question.DisplayOrder
	}
	if question.Order == 0 {
		// Get max order for this experience
		existingQuestions, err := s.questionRepo.GetByExperienceID(ctx, experienceID)
		if err == nil && len(existingQuestions) > 0 {
			maxOrder := 0
			for _, q := range existingQuestions {
				if q.Order > maxOrder {
					maxOrder = q.Order
				}
				if q.DisplayOrder > maxOrder {
					maxOrder = q.DisplayOrder
				}
			}
			question.Order = maxOrder + 1
			question.DisplayOrder = maxOrder + 1
		} else {
			question.Order = 1
			question.DisplayOrder = 1
		}
	}
	if question.AIConfig == nil {
		question.AIConfig = make(map[string]interface{})
	}
	if question.CreatedAt.IsZero() {
		question.CreatedAt = time.Now()
	}
	if question.UpdatedAt.IsZero() {
		question.UpdatedAt = time.Now()
	}

	// Validate config matches question type
	if err := question.ValidateConfig(); err != nil {
		return nil, fmt.Errorf("invalid config for question type %s: %w", question.Type, err)
	}

	question.ExperienceID = experienceID

	if err := s.questionRepo.Create(ctx, question); err != nil {
		return nil, err
	}

	return question, nil
}

// CreateQuestionLegacy creates a question using the legacy signature for backward compatibility
func (s *QuestionService) CreateQuestionLegacy(
	ctx context.Context,
	experienceID uuid.UUID,
	qType domain.QuestionType,
	textPrompt string,
	options []interface{},
	displayOrder int,
) (*domain.Question, error) {
	question := &domain.Question{
		ID:           uuid.New(),
		ExperienceID: experienceID,
		Type:         qType,
		Title:        textPrompt,
		TextPrompt:   textPrompt,
		Options:      options,
		AIConfig:     make(map[string]interface{}),
		Order:        displayOrder,
		DisplayOrder: displayOrder,
		Required:     false,
		Disabled:     false,
		Hidden:       false,
		ReadOnly:     false,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	return s.CreateQuestion(ctx, experienceID, question)
}

func (s *QuestionService) GetQuestion(ctx context.Context, id uuid.UUID) (*domain.Question, error) {
	question, err := s.questionRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if question == nil {
		return nil, errors.New("question not found")
	}
	return question, nil
}

func (s *QuestionService) ListQuestions(ctx context.Context, experienceID uuid.UUID) ([]domain.Question, error) {
	return s.questionRepo.GetByExperienceID(ctx, experienceID)
}

func (s *QuestionService) UpdateQuestion(ctx context.Context, question *domain.Question) error {
	// Ensure title is set
	if question.Title == "" && question.TextPrompt != "" {
		question.Title = question.TextPrompt
	}
	// Ensure order is set
	if question.Order == 0 && question.DisplayOrder > 0 {
		question.Order = question.DisplayOrder
	}
	
	// Validate config matches question type
	if err := question.ValidateConfig(); err != nil {
		return fmt.Errorf("invalid config for question type %s: %w", question.Type, err)
	}
	
	question.UpdatedAt = time.Now()
	return s.questionRepo.Update(ctx, question)
}

func (s *QuestionService) DeleteQuestion(ctx context.Context, id uuid.UUID) error {
	return s.questionRepo.Delete(ctx, id)
}

func (s *QuestionService) ReorderQuestions(ctx context.Context, experienceID uuid.UUID, questionIDs []uuid.UUID) error {
	// Verify experience exists
	experience, err := s.experienceRepo.GetByID(ctx, experienceID)
	if err != nil {
		return err
	}
	if experience == nil {
		return errors.New("experience not found")
	}

	return s.questionRepo.Reorder(ctx, experienceID, questionIDs)
}

