package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type QuestionRepository struct {
	db *pgxpool.Pool
}

func NewQuestionRepository(db *pgxpool.Pool) *QuestionRepository {
	return &QuestionRepository{db: db}
}

func (r *QuestionRepository) Create(ctx context.Context, question *domain.Question) error {
	// Ensure title is set (use text_prompt as fallback for backward compatibility)
	title := question.Title
	if title == "" {
		title = question.TextPrompt
	}
	
	// Ensure order is set (use display_order as fallback)
	order := question.Order
	if order == 0 && question.DisplayOrder > 0 {
		order = question.DisplayOrder
	}

	query := `
		INSERT INTO questions (
			id, experience_id, type, title, text_prompt, description,
			required, "order", display_order, options, config, validation,
			logic, placeholder, default_value, help_text, disabled,
			hidden, read_only, ai_config, created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
	`
	
	var optionsJSON []byte
	if question.Options != nil {
		optionsJSON, _ = json.Marshal(question.Options)
	}
	
	var configJSON []byte
	if question.Config != nil {
		// Check if config is empty map - don't send empty configs
		if configMap, ok := question.Config.(map[string]interface{}); ok && len(configMap) == 0 {
			configJSON = nil
		} else {
			configJSON, _ = json.Marshal(question.Config)
		}
	}
	
	var validationJSON []byte
	if question.Validation != nil {
		validationJSON, _ = json.Marshal(question.Validation)
	}
	
	var logicJSON []byte
	if question.Logic != nil {
		logicJSON, _ = json.Marshal(question.Logic)
	}
	
	var defaultValueJSON []byte
	if question.DefaultValue != nil {
		defaultValueJSON, _ = json.Marshal(question.DefaultValue)
	}
	
	aiConfigJSON, _ := json.Marshal(question.AIConfig)
	
	_, err := r.db.Exec(ctx, query,
		question.ID,
		question.ExperienceID,
		question.Type,
		title,
		question.TextPrompt,
		question.Description,
		question.Required,
		order,
		question.DisplayOrder,
		optionsJSON,
		configJSON,
		validationJSON,
		logicJSON,
		question.Placeholder,
		defaultValueJSON,
		question.HelpText,
		question.Disabled,
		question.Hidden,
		question.ReadOnly,
		aiConfigJSON,
		question.CreatedAt,
		question.UpdatedAt,
	)
	return err
}

func (r *QuestionRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Question, error) {
	query := `
		SELECT id, experience_id, type, title, text_prompt, description,
			required, "order", display_order, options, config, validation,
			logic, placeholder, default_value, help_text, disabled,
			hidden, read_only, ai_config, created_at, updated_at
		FROM questions
		WHERE id = $1
	`
	var question domain.Question
	var title, textPrompt, description, placeholder, helpText *string
	var optionsJSON, configJSON, validationJSON, logicJSON, defaultValueJSON, aiConfigJSON []byte
	var order, displayOrder *int
	var createdAt, updatedAt time.Time
	
	err := r.db.QueryRow(ctx, query, id).Scan(
		&question.ID,
		&question.ExperienceID,
		&question.Type,
		&title,
		&textPrompt,
		&description,
		&question.Required,
		&order,
		&displayOrder,
		&optionsJSON,
		&configJSON,
		&validationJSON,
		&logicJSON,
		&placeholder,
		&defaultValueJSON,
		&helpText,
		&question.Disabled,
		&question.Hidden,
		&question.ReadOnly,
		&aiConfigJSON,
		&createdAt,
		&updatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	
	// Handle nullable fields
	if title != nil {
		question.Title = *title
	}
	if textPrompt != nil {
		question.TextPrompt = *textPrompt
	}
	if question.Title == "" && question.TextPrompt != "" {
		question.Title = question.TextPrompt
	}
	if description != nil {
		question.Description = *description
	}
	if placeholder != nil {
		question.Placeholder = *placeholder
	}
	if helpText != nil {
		question.HelpText = *helpText
	}
	if order != nil {
		question.Order = *order
	}
	if displayOrder != nil {
		question.DisplayOrder = *displayOrder
	}
	if question.Order == 0 && question.DisplayOrder > 0 {
		question.Order = question.DisplayOrder
	}
	
	// Unmarshal JSON fields
	if len(optionsJSON) > 0 {
		json.Unmarshal(optionsJSON, &question.Options)
	}
	if len(configJSON) > 0 {
		json.Unmarshal(configJSON, &question.Config)
	}
	if len(validationJSON) > 0 {
		var validation domain.ValidationRules
		if err := json.Unmarshal(validationJSON, &validation); err == nil {
			question.Validation = &validation
		}
	}
	if len(logicJSON) > 0 {
		var logic domain.QuestionLogic
		if err := json.Unmarshal(logicJSON, &logic); err == nil {
			question.Logic = &logic
		}
	}
	if len(defaultValueJSON) > 0 {
		json.Unmarshal(defaultValueJSON, &question.DefaultValue)
	}
	if len(aiConfigJSON) > 0 {
		json.Unmarshal(aiConfigJSON, &question.AIConfig)
	}
	
	question.CreatedAt = createdAt
	question.UpdatedAt = updatedAt
	return &question, nil
}

func (r *QuestionRepository) GetByExperienceID(ctx context.Context, experienceID uuid.UUID) ([]domain.Question, error) {
	query := `
		SELECT id, experience_id, type, title, text_prompt, description,
			required, "order", display_order, options, config, validation,
			logic, placeholder, default_value, help_text, disabled,
			hidden, read_only, ai_config, created_at, updated_at
		FROM questions
		WHERE experience_id = $1
		ORDER BY COALESCE("order", display_order, 0) ASC
	`
	rows, err := r.db.Query(ctx, query, experienceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var questions []domain.Question
	for rows.Next() {
		var question domain.Question
		var title, textPrompt, description, placeholder, helpText *string
		var optionsJSON, configJSON, validationJSON, logicJSON, defaultValueJSON, aiConfigJSON []byte
		var order, displayOrder *int
		var createdAt, updatedAt time.Time
		
		if err := rows.Scan(
			&question.ID,
			&question.ExperienceID,
			&question.Type,
			&title,
			&textPrompt,
			&description,
			&question.Required,
			&order,
			&displayOrder,
			&optionsJSON,
			&configJSON,
			&validationJSON,
			&logicJSON,
			&placeholder,
			&defaultValueJSON,
			&helpText,
			&question.Disabled,
			&question.Hidden,
			&question.ReadOnly,
			&aiConfigJSON,
			&createdAt,
			&updatedAt,
		); err != nil {
			return nil, err
		}
		
		// Handle nullable fields
		if title != nil {
			question.Title = *title
		}
		if textPrompt != nil {
			question.TextPrompt = *textPrompt
		}
		if question.Title == "" && question.TextPrompt != "" {
			question.Title = question.TextPrompt
		}
		if description != nil {
			question.Description = *description
		}
		if placeholder != nil {
			question.Placeholder = *placeholder
		}
		if helpText != nil {
			question.HelpText = *helpText
		}
		if order != nil {
			question.Order = *order
		}
		if displayOrder != nil {
			question.DisplayOrder = *displayOrder
		}
		if question.Order == 0 && question.DisplayOrder > 0 {
			question.Order = question.DisplayOrder
		}
		
		// Unmarshal JSON fields
		if len(optionsJSON) > 0 {
			json.Unmarshal(optionsJSON, &question.Options)
		}
		if len(configJSON) > 0 {
			json.Unmarshal(configJSON, &question.Config)
		}
		if len(validationJSON) > 0 {
			var validation domain.ValidationRules
			if err := json.Unmarshal(validationJSON, &validation); err == nil {
				question.Validation = &validation
			}
		}
		if len(logicJSON) > 0 {
			var logic domain.QuestionLogic
			if err := json.Unmarshal(logicJSON, &logic); err == nil {
				question.Logic = &logic
			}
		}
		if len(defaultValueJSON) > 0 {
			json.Unmarshal(defaultValueJSON, &question.DefaultValue)
		}
		if len(aiConfigJSON) > 0 {
			json.Unmarshal(aiConfigJSON, &question.AIConfig)
		}
		
		question.CreatedAt = createdAt
		question.UpdatedAt = updatedAt
		questions = append(questions, question)
	}
	return questions, rows.Err()
}

func (r *QuestionRepository) Update(ctx context.Context, question *domain.Question) error {
	// Ensure title is set (use text_prompt as fallback)
	title := question.Title
	if title == "" {
		title = question.TextPrompt
	}
	
	// Ensure order is set (use display_order as fallback)
	order := question.Order
	if order == 0 && question.DisplayOrder > 0 {
		order = question.DisplayOrder
	}

	query := `
		UPDATE questions
		SET type = $1, title = $2, text_prompt = $3, description = $4,
			required = $5, "order" = $6, display_order = $7, options = $8,
			config = $9, validation = $10, logic = $11, placeholder = $12,
			default_value = $13, help_text = $14, disabled = $15,
			hidden = $16, read_only = $17, ai_config = $18, updated_at = $19
		WHERE id = $20
	`
	
	optionsJSON, _ := json.Marshal(question.Options)
	configJSON, _ := json.Marshal(question.Config)
	validationJSON, _ := json.Marshal(question.Validation)
	logicJSON, _ := json.Marshal(question.Logic)
	defaultValueJSON, _ := json.Marshal(question.DefaultValue)
	aiConfigJSON, _ := json.Marshal(question.AIConfig)
	
	_, err := r.db.Exec(ctx, query,
		question.Type,
		title,
		question.TextPrompt,
		question.Description,
		question.Required,
		order,
		question.DisplayOrder,
		optionsJSON,
		configJSON,
		validationJSON,
		logicJSON,
		question.Placeholder,
		defaultValueJSON,
		question.HelpText,
		question.Disabled,
		question.Hidden,
		question.ReadOnly,
		aiConfigJSON,
		time.Now(),
		question.ID,
	)
	return err
}

func (r *QuestionRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM questions WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *QuestionRepository) DeleteByExperienceID(ctx context.Context, experienceID uuid.UUID) error {
	query := `DELETE FROM questions WHERE experience_id = $1`
	_, err := r.db.Exec(ctx, query, experienceID)
	return err
}

func (r *QuestionRepository) Reorder(ctx context.Context, experienceID uuid.UUID, questionIDs []uuid.UUID) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for i, questionID := range questionIDs {
		_, err := tx.Exec(ctx,
			`UPDATE questions SET "order" = $1, display_order = $1, updated_at = NOW() WHERE id = $2 AND experience_id = $3`,
			i+1, // Start from 1
			questionID,
			experienceID,
		)
		if err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}

