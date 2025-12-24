package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
)

type ProjectRepository struct {
	db *pgxpool.Pool
}

func NewProjectRepository(db *pgxpool.Pool) *ProjectRepository {
	return &ProjectRepository{db: db}
}

func (r *ProjectRepository) Create(ctx context.Context, project *domain.Project) error {
	query := `
		INSERT INTO projects (id, org_id, name, goal_description, status, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
	`
	_, err := r.db.Exec(ctx, query,
		project.ID,
		project.OrgID,
		project.Name,
		project.GoalDescription,
		project.Status,
		project.CreatedAt,
		project.UpdatedAt,
	)
	return err
}

func (r *ProjectRepository) GetByID(ctx context.Context, id uuid.UUID, orgID uuid.UUID) (*domain.Project, error) {
	query := `
		SELECT id, org_id, name, goal_description, status, created_at, updated_at
		FROM projects
		WHERE id = $1 AND org_id = $2
	`
	var project domain.Project
	var createdAt, updatedAt time.Time
	err := r.db.QueryRow(ctx, query, id, orgID).Scan(
		&project.ID,
		&project.OrgID,
		&project.Name,
		&project.GoalDescription,
		&project.Status,
		&createdAt,
		&updatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	project.CreatedAt = createdAt
	project.UpdatedAt = updatedAt
	return &project, nil
}

func (r *ProjectRepository) GetByOrgID(ctx context.Context, orgID uuid.UUID) ([]domain.Project, error) {
	query := `
		SELECT id, org_id, name, goal_description, status, created_at, updated_at
		FROM projects
		WHERE org_id = $1
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var projects []domain.Project
	for rows.Next() {
		var project domain.Project
		var createdAt, updatedAt time.Time
		if err := rows.Scan(
			&project.ID,
			&project.OrgID,
			&project.Name,
			&project.GoalDescription,
			&project.Status,
			&createdAt,
			&updatedAt,
		); err != nil {
			return nil, err
		}
		project.CreatedAt = createdAt
		project.UpdatedAt = updatedAt
		projects = append(projects, project)
	}
	return projects, rows.Err()
}

func (r *ProjectRepository) Update(ctx context.Context, project *domain.Project) error {
	query := `
		UPDATE projects
		SET name = $1, goal_description = $2, status = $3, updated_at = $4
		WHERE id = $5 AND org_id = $6
	`
	_, err := r.db.Exec(ctx, query,
		project.Name,
		project.GoalDescription,
		project.Status,
		time.Now(),
		project.ID,
		project.OrgID,
	)
	return err
}

func (r *ProjectRepository) Delete(ctx context.Context, id uuid.UUID, orgID uuid.UUID) error {
	query := `DELETE FROM projects WHERE id = $1 AND org_id = $2`
	_, err := r.db.Exec(ctx, query, id, orgID)
	return err
}

