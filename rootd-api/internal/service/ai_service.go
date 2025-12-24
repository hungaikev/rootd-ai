package service

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"

	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/config"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	openai "github.com/sashabaranov/go-openai"
)

type AIService struct {
	cfg               *config.Config
	client            *openai.Client
	projectService    *ProjectService
	experienceService *ExperienceService
	questionService   *QuestionService
}

func NewAIService(
	cfg *config.Config,
	projectService *ProjectService,
	experienceService *ExperienceService,
	questionService *QuestionService,
) *AIService {
	var client *openai.Client
	if cfg.AI.Provider == "openai" && cfg.AI.OpenAIKey != "" {
		client = openai.NewClient(cfg.AI.OpenAIKey)
	}

	return &AIService{
		cfg:               cfg,
		client:            client,
		projectService:    projectService,
		experienceService: experienceService,
		questionService:   questionService,
	}
}

func (s *AIService) GenerateProject(ctx context.Context, orgID uuid.UUID, goal string, sourceURL string) (*domain.AIGeneratedProject, error) {
	if s.client == nil {
		return nil, errors.New("AI service not configured")
	}

	// Build prompt
	prompt := s.buildProjectPrompt(goal, sourceURL)

	// Call OpenAI
	resp, err := s.client.CreateChatCompletion(
		ctx,
		openai.ChatCompletionRequest{
			Model: s.cfg.AI.Model,
			Messages: []openai.ChatCompletionMessage{
				{
					Role:    openai.ChatMessageRoleSystem,
					Content: "You are an expert user researcher and survey designer. Generate well-structured surveys with balanced question types.",
				},
				{
					Role:    openai.ChatMessageRoleUser,
					Content: prompt,
				},
			},
			Temperature: 0.7,
			MaxTokens:   s.cfg.AI.MaxTokens,
			ResponseFormat: &openai.ChatCompletionResponseFormat{
				Type: openai.ChatCompletionResponseFormatTypeJSONObject,
			},
		},
	)

	if err != nil {
		return nil, fmt.Errorf("AI generation failed: %w", err)
	}

	if len(resp.Choices) == 0 {
		return nil, errors.New("no response from AI")
	}

	// Parse JSON response
	content := resp.Choices[0].Message.Content
	var generated domain.AIGeneratedProject
	if err := json.Unmarshal([]byte(content), &generated); err != nil {
		return nil, fmt.Errorf("failed to parse AI response: %w", err)
	}

	return &generated, nil
}

func (s *AIService) buildProjectPrompt(goal string, sourceURL string) string {
	var prompt strings.Builder

	prompt.WriteString("Generate a complete research project with a survey based on the following goal:\n\n")
	prompt.WriteString(fmt.Sprintf("Goal: %s\n\n", goal))

	if sourceURL != "" {
		prompt.WriteString(fmt.Sprintf("Additional context URL: %s\n\n", sourceURL))
	}

	prompt.WriteString(`Return a JSON object with this exact structure:
{
  "name": "Project name (max 50 chars)",
  "goal_description": "Detailed description of the research goal",
  "experience": {
    "type": "SURVEY",
    "is_conversational": false,
    "questions": [
      {
        "type": "multiple_choice",
        "text_prompt": "Question text",
        "options": ["Option 1", "Option 2", "Option 3"],
        "display_order": 1
      },
      {
        "type": "rating",
        "text_prompt": "Rate your satisfaction",
        "options": [5],
        "display_order": 2
      },
      {
        "type": "text",
        "text_prompt": "Any additional comments?",
        "options": [],
        "display_order": 3
      }
    ]
  }
}

Requirements:
- Include 5-10 questions total
- Mix question types: multiple_choice, rating (1-5 scale), and text
- Questions should be relevant to the goal
- Display order should be sequential starting from 1
- For rating questions, set options to [5] to indicate 5-point scale
- For multiple_choice, provide 3-5 options
- For text questions, leave options empty`)

	return prompt.String()
}

func (s *AIService) CreateProjectFromAI(ctx context.Context, orgID uuid.UUID, generated *domain.AIGeneratedProject) (*domain.CreateProjectJobOutput, error) {
	// Create project
	project, err := s.projectService.CreateProject(ctx, orgID, generated.Name, generated.GoalDescription)
	if err != nil {
		return nil, err
	}

	// Create experience
	experience, err := s.experienceService.CreateExperience(
		ctx,
		project.ID,
		orgID,
		generated.Experience.Type,
		generated.Experience.IsConversational,
	)
	if err != nil {
		return nil, err
	}

	// Create questions
	for _, q := range generated.Experience.Questions {
		var options []interface{}
		for _, opt := range q.Options {
			options = append(options, opt)
		}

		question := &domain.Question{
			Type:       q.Type,
			Title:      q.TextPrompt,
			TextPrompt: q.TextPrompt,
			Options:    options,
			Order:      q.DisplayOrder,
			DisplayOrder: q.DisplayOrder,
			Required:   false,
		}
		_, err := s.questionService.CreateQuestion(ctx, experience.ID, question)
		if err != nil {
			return nil, err
		}
	}

	return &domain.CreateProjectJobOutput{
		ProjectID:    project.ID,
		ExperienceID: experience.ID,
	}, nil
}
