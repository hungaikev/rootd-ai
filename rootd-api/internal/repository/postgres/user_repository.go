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

type UserRepository struct {
	db *pgxpool.Pool
}

func NewUserRepository(db *pgxpool.Pool) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) Create(ctx context.Context, user *domain.User) error {
	query := `
		INSERT INTO users (id, email, password_hash, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5)
	`
	_, err := r.db.Exec(ctx, query, user.ID, user.Email, user.PasswordHash, user.CreatedAt, user.UpdatedAt)
	return err
}

func (r *UserRepository) GetByID(ctx context.Context, id uuid.UUID) (*domain.User, error) {
	query := `
		SELECT id, email, password_hash, created_at, updated_at
		FROM users
		WHERE id = $1
	`
	var user domain.User
	var createdAt, updatedAt time.Time
	err := r.db.QueryRow(ctx, query, id).Scan(
		&user.ID,
		&user.Email,
		&user.PasswordHash,
		&createdAt,
		&updatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	user.CreatedAt = createdAt
	user.UpdatedAt = updatedAt
	return &user, nil
}

func (r *UserRepository) GetByEmail(ctx context.Context, email string) (*domain.User, error) {
	query := `
		SELECT id, email, password_hash, created_at, updated_at
		FROM users
		WHERE email = $1
	`
	var user domain.User
	var createdAt, updatedAt time.Time
	err := r.db.QueryRow(ctx, query, email).Scan(
		&user.ID,
		&user.Email,
		&user.PasswordHash,
		&createdAt,
		&updatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	user.CreatedAt = createdAt
	user.UpdatedAt = updatedAt
	return &user, nil
}

func (r *UserRepository) AddToOrganization(ctx context.Context, userID, orgID uuid.UUID, role domain.UserRole) error {
	query := `
		INSERT INTO user_organizations (user_id, org_id, role, created_at)
		VALUES ($1, $2, $3, $4)
		ON CONFLICT (user_id, org_id) DO UPDATE SET role = $3
	`
	_, err := r.db.Exec(ctx, query, userID, orgID, role, time.Now())
	return err
}

func (r *UserRepository) GetUserOrganizations(ctx context.Context, userID uuid.UUID) ([]domain.UserOrganization, error) {
	query := `
		SELECT user_id, org_id, role, created_at
		FROM user_organizations
		WHERE user_id = $1
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var orgs []domain.UserOrganization
	for rows.Next() {
		var org domain.UserOrganization
		var createdAt time.Time
		if err := rows.Scan(&org.UserID, &org.OrgID, &org.Role, &createdAt); err != nil {
			return nil, err
		}
		org.CreatedAt = createdAt
		orgs = append(orgs, org)
	}
	return orgs, rows.Err()
}

func (r *UserRepository) GetUserWithOrgs(ctx context.Context, userID uuid.UUID) (*domain.UserWithOrgs, error) {
	user, err := r.GetByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, nil
	}

	orgs, err := r.GetUserOrganizations(ctx, userID)
	if err != nil {
		return nil, err
	}

	return &domain.UserWithOrgs{
		User:          user,
		Organizations: orgs,
	}, nil
}

