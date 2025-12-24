package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type ExperienceRepository struct {
	db *pgxpool.Pool
}

func NewExperienceRepository(db *pgxpool.Pool) *ExperienceRepository {
	return &ExperienceRepository{db: db}
}

func (r *ExperienceRepository) Create(ctx context.Context, experience *domain.Experience) error {
	query := `
		INSERT INTO experiences (
			id, project_id, type, title, description, status, schema_version, 
			is_conversational, short_code, settings, ui_config, 
			published_at, archived_at, closed_at, created_at, updated_at
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
	`
	
	var settingsJSON []byte
	if experience.Settings != nil {
		settingsJSON, _ = json.Marshal(experience.Settings)
	}
	// Use empty JSONB object instead of nil to match database default
	if len(settingsJSON) == 0 {
		settingsJSON = []byte("{}")
	}
	
	var uiConfigJSON []byte
	if experience.UIConfig != nil && len(experience.UIConfig) > 0 {
		uiConfigJSON, _ = json.Marshal(experience.UIConfig)
	}
	// Use empty JSONB object instead of nil to match database default
	if len(uiConfigJSON) == 0 {
		uiConfigJSON = []byte("{}")
	}
	
	// Set default status if not provided
	status := experience.Status
	if status == "" {
		status = domain.ExperienceStatusDraft
	}
	
	_, err := r.db.Exec(ctx, query,
		experience.ID,
		experience.ProjectID,
		experience.Type,
		experience.Title,
		experience.Description,
		status,
		experience.SchemaVersion,
		experience.IsConversational,
		experience.ShortCode,
		settingsJSON,
		uiConfigJSON,
		experience.PublishedAt,
		experience.ArchivedAt,
		experience.ClosedAt,
		experience.CreatedAt,
		experience.UpdatedAt,
	)
	return err
}

func (r *ExperienceRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Experience, error) {
	query := `
		SELECT id, project_id, type, title, description, status, schema_version, 
		       is_conversational, short_code, settings, ui_config, 
		       published_at, archived_at, closed_at, created_at, updated_at
		FROM experiences
		WHERE id = $1
	`
	var experience domain.Experience
	var shortCode *string
	var status *string
	var title, description *string
	var settingsJSON, uiConfigJSON []byte
	var publishedAt, archivedAt, closedAt *time.Time
	var createdAt, updatedAt time.Time
	err := r.db.QueryRow(ctx, query, id).Scan(
		&experience.ID,
		&experience.ProjectID,
		&experience.Type,
		&title,
		&description,
		&status,
		&experience.SchemaVersion,
		&experience.IsConversational,
		&shortCode,
		&settingsJSON,
		&uiConfigJSON,
		&publishedAt,
		&archivedAt,
		&closedAt,
		&createdAt,
		&updatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	experience.ShortCode = shortCode
	if title != nil {
		experience.Title = *title
	}
	if description != nil {
		experience.Description = *description
	}
	if status != nil {
		experience.Status = domain.ExperienceStatus(*status)
	} else {
		experience.Status = domain.ExperienceStatusDraft
	}
	if len(settingsJSON) > 0 {
		var settings domain.ExperienceSettings
		if err := json.Unmarshal(settingsJSON, &settings); err == nil {
			experience.Settings = &settings
		}
	}
	if len(uiConfigJSON) > 0 {
		json.Unmarshal(uiConfigJSON, &experience.UIConfig)
	}
	experience.PublishedAt = publishedAt
	experience.ArchivedAt = archivedAt
	experience.ClosedAt = closedAt
	experience.CreatedAt = createdAt
	experience.UpdatedAt = updatedAt
	return &experience, nil
}

func (r *ExperienceRepository) GetByProjectID(ctx context.Context, projectID uuid.UUID) ([]domain.Experience, error) {
	query := `
		SELECT id, project_id, type, title, description, status, schema_version, 
		       is_conversational, short_code, settings, ui_config, 
		       published_at, archived_at, closed_at, created_at, updated_at
		FROM experiences
		WHERE project_id = $1
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, projectID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var experiences []domain.Experience
	for rows.Next() {
		var experience domain.Experience
		var shortCode *string
		var status *string
		var title, description *string
		var settingsJSON, uiConfigJSON []byte
		var publishedAt, archivedAt, closedAt *time.Time
		var createdAt, updatedAt time.Time
		if err := rows.Scan(
			&experience.ID,
			&experience.ProjectID,
			&experience.Type,
			&title,
			&description,
			&status,
			&experience.SchemaVersion,
			&experience.IsConversational,
			&shortCode,
			&settingsJSON,
			&uiConfigJSON,
			&publishedAt,
			&archivedAt,
			&closedAt,
			&createdAt,
			&updatedAt,
		); err != nil {
			return nil, err
		}
		experience.ShortCode = shortCode
		if title != nil {
			experience.Title = *title
		}
		if description != nil {
			experience.Description = *description
		}
		if status != nil {
			experience.Status = domain.ExperienceStatus(*status)
		} else {
			experience.Status = domain.ExperienceStatusDraft
		}
		if len(settingsJSON) > 0 {
			var settings domain.ExperienceSettings
			if err := json.Unmarshal(settingsJSON, &settings); err == nil {
				experience.Settings = &settings
			}
		}
		if len(uiConfigJSON) > 0 {
			json.Unmarshal(uiConfigJSON, &experience.UIConfig)
		}
		experience.PublishedAt = publishedAt
		experience.ArchivedAt = archivedAt
		experience.ClosedAt = closedAt
		experience.CreatedAt = createdAt
		experience.UpdatedAt = updatedAt
		experiences = append(experiences, experience)
	}
	return experiences, rows.Err()
}

func (r *ExperienceRepository) GetByShortCode(ctx context.Context, shortCode string) (*domain.Experience, error) {
	query := `
		SELECT id, project_id, type, title, description, status, schema_version, 
		       is_conversational, short_code, settings, ui_config, 
		       published_at, archived_at, closed_at, created_at, updated_at
		FROM experiences
		WHERE short_code = $1
	`
	var experience domain.Experience
	var code *string
	var status *string
	var title, description *string
	var settingsJSON, uiConfigJSON []byte
	var publishedAt, archivedAt, closedAt *time.Time
	var createdAt, updatedAt time.Time
	err := r.db.QueryRow(ctx, query, shortCode).Scan(
		&experience.ID,
		&experience.ProjectID,
		&experience.Type,
		&title,
		&description,
		&status,
		&experience.SchemaVersion,
		&experience.IsConversational,
		&code,
		&settingsJSON,
		&uiConfigJSON,
		&publishedAt,
		&archivedAt,
		&closedAt,
		&createdAt,
		&updatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	experience.ShortCode = code
	if title != nil {
		experience.Title = *title
	}
	if description != nil {
		experience.Description = *description
	}
	if status != nil {
		experience.Status = domain.ExperienceStatus(*status)
	} else {
		experience.Status = domain.ExperienceStatusDraft
	}
	if len(settingsJSON) > 0 {
		var settings domain.ExperienceSettings
		if err := json.Unmarshal(settingsJSON, &settings); err == nil {
			experience.Settings = &settings
		}
	}
	if len(uiConfigJSON) > 0 {
		json.Unmarshal(uiConfigJSON, &experience.UIConfig)
	}
	experience.PublishedAt = publishedAt
	experience.ArchivedAt = archivedAt
	experience.ClosedAt = closedAt
	experience.CreatedAt = createdAt
	experience.UpdatedAt = updatedAt
	return &experience, nil
}

func (r *ExperienceRepository) Update(ctx context.Context, experience *domain.Experience) error {
	query := `
		UPDATE experiences
		SET type = $1, title = $2, description = $3, status = $4, schema_version = $5, 
		    is_conversational = $6, settings = $7, ui_config = $8, 
		    published_at = $9, archived_at = $10, closed_at = $11, updated_at = $12
		WHERE id = $13
	`
	
	var settingsJSON []byte
	if experience.Settings != nil {
		settingsJSON, _ = json.Marshal(experience.Settings)
	}
	// Use empty JSONB object instead of nil to match database default
	if len(settingsJSON) == 0 {
		settingsJSON = []byte("{}")
	}
	
	var uiConfigJSON []byte
	if experience.UIConfig != nil && len(experience.UIConfig) > 0 {
		uiConfigJSON, _ = json.Marshal(experience.UIConfig)
	}
	// Use empty JSONB object instead of nil to match database default
	if len(uiConfigJSON) == 0 {
		uiConfigJSON = []byte("{}")
	}
	
	status := experience.Status
	if status == "" {
		status = domain.ExperienceStatusDraft
	}
	
	_, err := r.db.Exec(ctx, query,
		experience.Type,
		experience.Title,
		experience.Description,
		status,
		experience.SchemaVersion,
		experience.IsConversational,
		settingsJSON,
		uiConfigJSON,
		experience.PublishedAt,
		experience.ArchivedAt,
		experience.ClosedAt,
		time.Now(),
		experience.ID,
	)
	return err
}

func (r *ExperienceRepository) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM experiences WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *ExperienceRepository) GenerateShortCode(ctx context.Context) (string, error) {
	// Generate a random 8-character alphanumeric code
	const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	const length = 8
	
	for i := 0; i < 10; i++ { // Try up to 10 times
		code := make([]byte, length)
		for j := range code {
			// Simple random generation (in production, use crypto/rand)
			code[j] = charset[time.Now().UnixNano()%int64(len(charset))]
		}
		shortCode := string(code)
		
		// Check if code already exists
		existing, err := r.GetByShortCode(ctx, shortCode)
		if err != nil {
			return "", err
		}
		if existing == nil {
			return shortCode, nil
		}
	}
	return "", fmt.Errorf("failed to generate unique short code")
}

