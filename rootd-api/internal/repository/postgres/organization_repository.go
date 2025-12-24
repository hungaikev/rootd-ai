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

type OrganizationRepository struct {
	db *pgxpool.Pool
}

func NewOrganizationRepository(db *pgxpool.Pool) *OrganizationRepository {
	return &OrganizationRepository{db: db}
}

func (r *OrganizationRepository) Create(ctx context.Context, org *domain.Organization) error {
	query := `
		INSERT INTO organizations (id, name, billing_plan, settings, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6)
	`
	settingsJSON, _ := json.Marshal(org.Settings)
	_, err := r.db.Exec(ctx, query, org.ID, org.Name, org.BillingPlan, settingsJSON, org.CreatedAt, org.UpdatedAt)
	return err
}

func (r *OrganizationRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.Organization, error) {
	query := `
		SELECT id, name, billing_plan, settings, created_at, updated_at
		FROM organizations
		WHERE id = $1
	`
	var org domain.Organization
	var settingsJSON []byte
	var createdAt, updatedAt time.Time
	err := r.db.QueryRow(ctx, query, id).Scan(
		&org.ID,
		&org.Name,
		&org.BillingPlan,
		&settingsJSON,
		&createdAt,
		&updatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	if len(settingsJSON) > 0 {
		json.Unmarshal(settingsJSON, &org.Settings)
	}
	org.CreatedAt = createdAt
	org.UpdatedAt = updatedAt
	return &org, nil
}

func (r *OrganizationRepository) GetByUserID(ctx context.Context, userID uuid.UUID) ([]domain.Organization, error) {
	query := `
		SELECT o.id, o.name, o.billing_plan, o.settings, o.created_at, o.updated_at
		FROM organizations o
		INNER JOIN user_organizations uo ON o.id = uo.org_id
		WHERE uo.user_id = $1
		ORDER BY o.created_at DESC
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var orgs []domain.Organization
	for rows.Next() {
		var org domain.Organization
		var settingsJSON []byte
		var createdAt, updatedAt time.Time
		if err := rows.Scan(&org.ID, &org.Name, &org.BillingPlan, &settingsJSON, &createdAt, &updatedAt); err != nil {
			return nil, err
		}
		if len(settingsJSON) > 0 {
			json.Unmarshal(settingsJSON, &org.Settings)
		}
		org.CreatedAt = createdAt
		org.UpdatedAt = updatedAt
		orgs = append(orgs, org)
	}
	return orgs, rows.Err()
}

