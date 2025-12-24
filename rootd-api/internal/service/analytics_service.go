package service

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type AnalyticsService struct {
	projectRepo    repository.ProjectRepository
	experienceRepo repository.ExperienceRepository
	questionRepo   repository.QuestionRepository
	responseRepo   repository.ResponseRepository
	answerRepo     repository.AnswerRepository
}

func NewAnalyticsService(
	projectRepo repository.ProjectRepository,
	experienceRepo repository.ExperienceRepository,
	questionRepo repository.QuestionRepository,
	responseRepo repository.ResponseRepository,
	answerRepo repository.AnswerRepository,
) *AnalyticsService {
	return &AnalyticsService{
		projectRepo:    projectRepo,
		experienceRepo: experienceRepo,
		questionRepo:   questionRepo,
		responseRepo:   responseRepo,
		answerRepo:     answerRepo,
	}
}

func (s *AnalyticsService) GetProjectInsights(ctx context.Context, projectID uuid.UUID, orgID uuid.UUID) (*domain.ProjectInsights, error) {
	// Verify project belongs to org
	project, err := s.projectRepo.GetByID(ctx, projectID, orgID)
	if err != nil {
		return nil, err
	}
	if project == nil {
		return nil, errors.New("project not found")
	}

	// Get all experiences for this project
	experiences, err := s.experienceRepo.GetByProjectID(ctx, projectID)
	if err != nil {
		return nil, err
	}

	insights := &domain.ProjectInsights{
		ProjectID:       projectID,
		ExperienceStats: make([]domain.ExperienceStats, 0),
	}

	var totalResponses, completedResponses int

	// Calculate stats for each experience
	for _, exp := range experiences {
		expStats := s.calculateExperienceStats(ctx, exp.ID)
		insights.ExperienceStats = append(insights.ExperienceStats, *expStats)
		totalResponses += expStats.TotalResponses
		completedResponses += expStats.CompletedResponses
	}

	insights.TotalResponses = totalResponses
	insights.CompletedResponses = completedResponses
	if totalResponses > 0 {
		insights.CompletionRate = float64(completedResponses) / float64(totalResponses) * 100
	}

	return insights, nil
}

func (s *AnalyticsService) calculateExperienceStats(ctx context.Context, experienceID uuid.UUID) *domain.ExperienceStats {
	// Get all responses for this experience
	responses, err := s.responseRepo.GetByExperienceID(ctx, experienceID)
	if err != nil {
		return &domain.ExperienceStats{
			ExperienceID: experienceID,
		}
	}

	stats := &domain.ExperienceStats{
		ExperienceID:    experienceID,
		QuestionStats:   make([]domain.QuestionStats, 0),
	}

	var completedCount int
	for _, resp := range responses {
		if resp.CompletedAt != nil {
			completedCount++
		}
	}

	stats.TotalResponses = len(responses)
	stats.CompletedResponses = completedCount

	// Get all questions for this experience
	questions, err := s.questionRepo.GetByExperienceID(ctx, experienceID)
	if err != nil {
		return stats
	}

	// Calculate stats for each question
	for _, question := range questions {
		questionStats := s.calculateQuestionStats(ctx, question, experienceID)
		stats.QuestionStats = append(stats.QuestionStats, *questionStats)
	}

	return stats
}

func (s *AnalyticsService) calculateQuestionStats(ctx context.Context, question domain.Question, experienceID uuid.UUID) *domain.QuestionStats {
	// Get all answers for this question
	answers, err := s.answerRepo.GetByQuestionID(ctx, question.ID)
	if err != nil {
		return &domain.QuestionStats{
			QuestionID:   question.ID,
			QuestionText: question.TextPrompt,
			QuestionType: question.Type,
		}
	}

	stats := &domain.QuestionStats{
		QuestionID:   question.ID,
		QuestionText: question.TextPrompt,
		QuestionType: question.Type,
		TotalAnswers: len(answers),
	}

	switch question.Type {
	case domain.QuestionTypeMultipleChoice,
		domain.QuestionTypeSingleChoice,
		domain.QuestionTypeDropdown,
		domain.QuestionTypeYesNo,
		domain.QuestionTypeTrueFalse,
		domain.QuestionTypeCheckbox,
		domain.QuestionTypeMultiSelect,
		domain.QuestionTypeLikertScale,
		domain.QuestionTypeCountry:
		stats.OptionCounts = make(map[string]int)
		for _, answer := range answers {
			if answer.ValueText != nil {
				stats.OptionCounts[*answer.ValueText]++
			} else if answer.ValueJSON != nil {
				// Handle array values for checkbox/multi-select
				if arr, ok := answer.ValueJSON.([]interface{}); ok {
					for _, item := range arr {
						if str, ok := item.(string); ok {
							stats.OptionCounts[str]++
						}
					}
				}
			}
		}

	case domain.QuestionTypeRating,
		domain.QuestionTypeNPSScore,
		domain.QuestionTypeStarRating,
		domain.QuestionTypeSlider,
		domain.QuestionTypeNumber,
		domain.QuestionTypeCurrency,
		domain.QuestionTypePercentage:
		var sum float64
		var count int
		for _, answer := range answers {
			if answer.ValueNumber != nil {
				sum += *answer.ValueNumber
				count++
			}
		}
		if count > 0 {
			avg := sum / float64(count)
			stats.AverageRating = &avg
		}

	case domain.QuestionTypeText,
		domain.QuestionTypeEmail,
		domain.QuestionTypePhone,
		domain.QuestionTypeURL,
		domain.QuestionTypePostalCode,
		domain.QuestionTypeContactInfo:
		// Limit to first 100 text answers for performance
		textAnswers := make([]string, 0)
		maxTextAnswers := 100
		for _, answer := range answers {
			if answer.ValueText != nil && len(textAnswers) < maxTextAnswers {
				textAnswers = append(textAnswers, *answer.ValueText)
			}
		}
		stats.TextAnswers = textAnswers

	case domain.QuestionTypeDatePicker,
		domain.QuestionTypeTimePicker,
		domain.QuestionTypeDateTime:
		// Store date values as text for display
		textAnswers := make([]string, 0)
		maxTextAnswers := 100
		for _, answer := range answers {
			if answer.ValueText != nil && len(textAnswers) < maxTextAnswers {
				textAnswers = append(textAnswers, *answer.ValueText)
			}
		}
		stats.TextAnswers = textAnswers

	case domain.QuestionTypeAddress:
		// Store address as JSON text representation
		textAnswers := make([]string, 0)
		maxTextAnswers := 50
		for _, answer := range answers {
			if answer.ValueJSON != nil && len(textAnswers) < maxTextAnswers {
				// Convert JSON to readable string
				if addr, ok := answer.ValueJSON.(map[string]interface{}); ok {
					addrStr := fmt.Sprintf("%s, %s, %s %s", 
						addr["street"], addr["city"], addr["state"], addr["zip"])
					textAnswers = append(textAnswers, addrStr)
				}
			}
		}
		stats.TextAnswers = textAnswers

	case domain.QuestionTypeRanking:
		// Store rankings as text (ordered list)
		textAnswers := make([]string, 0)
		maxTextAnswers := 50
		for _, answer := range answers {
			if answer.ValueJSON != nil && len(textAnswers) < maxTextAnswers {
				if arr, ok := answer.ValueJSON.([]interface{}); ok {
					rankingStr := ""
					for i, item := range arr {
						if i > 0 {
							rankingStr += " > "
						}
						rankingStr += fmt.Sprintf("%v", item)
					}
					textAnswers = append(textAnswers, rankingStr)
				}
			}
		}
		stats.TextAnswers = textAnswers

	case domain.QuestionTypeFileUpload,
		domain.QuestionTypeImageUpload:
		// Store file names/info
		textAnswers := make([]string, 0)
		maxTextAnswers := 50
		for _, answer := range answers {
			if answer.ValueText != nil && len(textAnswers) < maxTextAnswers {
				textAnswers = append(textAnswers, *answer.ValueText)
			}
		}
		stats.TextAnswers = textAnswers

	case domain.QuestionTypeConsent:
		// Count yes/no
		stats.OptionCounts = make(map[string]int)
		for _, answer := range answers {
			if answer.ValueText != nil {
				stats.OptionCounts[*answer.ValueText]++
			} else if answer.ValueJSON != nil {
				if boolVal, ok := answer.ValueJSON.(bool); ok {
					if boolVal {
						stats.OptionCounts["Agreed"]++
					} else {
						stats.OptionCounts["Declined"]++
					}
				}
			}
		}
	}

	return stats
}

func (s *AnalyticsService) GetExperienceInsights(ctx context.Context, experienceID uuid.UUID, orgID uuid.UUID) (*domain.ExperienceStats, error) {
	// Verify experience exists and belongs to org
	experience, err := s.experienceRepo.GetByID(ctx, experienceID)
	if err != nil {
		return nil, err
	}
	if experience == nil {
		return nil, errors.New("experience not found")
	}

	// Verify project belongs to org
	project, err := s.projectRepo.GetByID(ctx, experience.ProjectID, orgID)
	if err != nil {
		return nil, err
	}
	if project == nil {
		return nil, errors.New("project not found or access denied")
	}

	stats := s.calculateExperienceStats(ctx, experienceID)
	return stats, nil
}

func (s *AnalyticsService) GetQuestionInsights(ctx context.Context, questionID uuid.UUID, orgID uuid.UUID) (*domain.QuestionStats, error) {
	// Get question
	question, err := s.questionRepo.GetByID(ctx, questionID)
	if err != nil {
		return nil, err
	}
	if question == nil {
		return nil, errors.New("question not found")
	}

	// Verify experience belongs to org
	experience, err := s.experienceRepo.GetByID(ctx, question.ExperienceID)
	if err != nil {
		return nil, err
	}
	if experience == nil {
		return nil, errors.New("experience not found")
	}

	project, err := s.projectRepo.GetByID(ctx, experience.ProjectID, orgID)
	if err != nil {
		return nil, err
	}
	if project == nil {
		return nil, errors.New("project not found or access denied")
	}

	stats := s.calculateQuestionStats(ctx, *question, question.ExperienceID)
	return stats, nil
}

