package service

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type ResponseService struct {
	responseRepo   repository.ResponseRepository
	answerRepo     repository.AnswerRepository
	respondentRepo repository.RespondentRepository
	experienceRepo repository.ExperienceRepository
	questionRepo   repository.QuestionRepository
}

func NewResponseService(
	responseRepo repository.ResponseRepository,
	answerRepo repository.AnswerRepository,
	respondentRepo repository.RespondentRepository,
	experienceRepo repository.ExperienceRepository,
	questionRepo repository.QuestionRepository,
) *ResponseService {
	return &ResponseService{
		responseRepo:   responseRepo,
		answerRepo:     answerRepo,
		respondentRepo: respondentRepo,
		experienceRepo: experienceRepo,
		questionRepo:   questionRepo,
	}
}

func (s *ResponseService) CreateResponse(ctx context.Context, req *domain.CreateResponseRequest) (*domain.Response, error) {
	// Verify experience exists
	experience, err := s.experienceRepo.GetByID(ctx, req.ExperienceID)
	if err != nil {
		return nil, err
	}
	if experience == nil {
		return nil, errors.New("experience not found")
	}

	// Create anonymous respondent (optional - can be nil)
	var respondentID *uuid.UUID
	if req.Metadata != nil {
		if email, ok := req.Metadata["email"].(string); ok && email != "" {
			// Create or get respondent by email hash
			// For now, create anonymous respondent
			respondent := &domain.Respondent{
				ID:         uuid.New(),
				EmailHash:  &email, // In production, hash this
				TrustScore: 1.0,
				CreatedAt:  time.Now(),
			}
			if err := s.respondentRepo.Create(ctx, respondent); err != nil {
				return nil, err
			}
			respondentID = &respondent.ID
		}
	}

	response := &domain.Response{
		ID:           uuid.New(),
		ExperienceID: req.ExperienceID,
		RespondentID: respondentID,
		StartedAt:    time.Now(),
		Metadata:     req.Metadata,
		CreatedAt:    time.Now(),
	}

	if err := s.responseRepo.Create(ctx, response); err != nil {
		return nil, err
	}

	return response, nil
}

func (s *ResponseService) GetResponse(ctx context.Context, id uuid.UUID) (*domain.Response, error) {
	response, err := s.responseRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if response == nil {
		return nil, errors.New("response not found")
	}
	return response, nil
}

func (s *ResponseService) SubmitAnswers(ctx context.Context, responseID uuid.UUID, answers []domain.SubmitAnswerRequest) error {
	// Verify response exists
	response, err := s.responseRepo.GetByID(ctx, responseID)
	if err != nil {
		return err
	}
	if response == nil {
		return errors.New("response not found")
	}

	// Submit each answer
	for _, answerReq := range answers {
		questionID, err := uuid.Parse(answerReq.QuestionID)
		if err != nil {
			return fmt.Errorf("invalid question ID: %w", err)
		}

		// Verify question exists and belongs to the experience
		question, err := s.questionRepo.GetByID(ctx, questionID)
		if err != nil {
			return err
		}
		if question == nil {
			return fmt.Errorf("question not found: %s", answerReq.QuestionID)
		}
		if question.ExperienceID != response.ExperienceID {
			return errors.New("question does not belong to this experience")
		}

		// Create answer based on value type
		answer := &domain.Answer{
			ID:         uuid.New(),
			ResponseID: responseID,
			QuestionID: questionID,
			CreatedAt:  time.Now(),
		}

		// Determine value type and store appropriately
		switch v := answerReq.Value.(type) {
		case string:
			answer.ValueText = &v
		case float64:
			answer.ValueNumber = &v
		case int:
			f := float64(v)
			answer.ValueNumber = &f
		default:
			// Store as JSON for complex types
			answer.ValueJSON = v
		}

		if err := s.answerRepo.Create(ctx, answer); err != nil {
			return err
		}
	}

	return nil
}

func (s *ResponseService) CompleteResponse(ctx context.Context, responseID uuid.UUID) error {
	response, err := s.responseRepo.GetByID(ctx, responseID)
	if err != nil {
		return err
	}
	if response == nil {
		return errors.New("response not found")
	}

	now := time.Now()
	response.CompletedAt = &now

	// Generate hash for Web3 verification (simplified)
	hash := s.generateHash(response)
	response.Hash = &hash

	return s.responseRepo.Update(ctx, response)
}

func (s *ResponseService) generateHash(response *domain.Response) string {
	// Get all answers for this response
	answers, err := s.answerRepo.GetByResponseID(context.Background(), response.ID)
	if err != nil {
		return ""
	}

	// Create hash payload
	payload := fmt.Sprintf("%s:%s:%d", response.ID.String(), response.ExperienceID.String(), response.StartedAt.Unix())
	for _, answer := range answers {
		payload += fmt.Sprintf(":%s:%v", answer.QuestionID.String(), answer.ValueText)
	}

	// Generate SHA-256 hash
	hasher := sha256.New()
	hasher.Write([]byte(payload))
	return hex.EncodeToString(hasher.Sum(nil))
}

func (s *ResponseService) GetResponseAnswers(ctx context.Context, responseID uuid.UUID) ([]domain.Answer, error) {
	return s.answerRepo.GetByResponseID(ctx, responseID)
}

func (s *ResponseService) GetResponsesByExperienceID(ctx context.Context, experienceID uuid.UUID) ([]domain.Response, error) {
	return s.responseRepo.GetByExperienceID(ctx, experienceID)
}

func (s *ResponseService) GetResponsesByQuestionID(ctx context.Context, questionID uuid.UUID) ([]domain.Response, error) {
	// Get all answers for this question
	answers, err := s.answerRepo.GetByQuestionID(ctx, questionID)
	if err != nil {
		return nil, err
	}

	// Get unique response IDs
	responseIDMap := make(map[uuid.UUID]bool)
	for _, answer := range answers {
		responseIDMap[answer.ResponseID] = true
	}

	// Fetch each response
	responses := make([]domain.Response, 0, len(responseIDMap))
	for responseID := range responseIDMap {
		response, err := s.responseRepo.GetByID(ctx, responseID)
		if err != nil {
			continue
		}
		if response != nil {
			responses = append(responses, *response)
		}
	}

	return responses, nil
}

func (s *ResponseService) DeleteResponse(ctx context.Context, responseID uuid.UUID) error {
	// Verify response exists
	response, err := s.responseRepo.GetByID(ctx, responseID)
	if err != nil {
		return err
	}
	if response == nil {
		return errors.New("response not found")
	}

	// Note: Answers will be deleted via CASCADE if foreign key constraint is set
	// Otherwise, we would need to delete answers first
	return s.responseRepo.Delete(ctx, responseID)
}

