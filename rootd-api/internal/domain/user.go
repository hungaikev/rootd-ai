package domain

import (
	"time"

	"github.com/google/uuid"
)

type UserRole string

const (
	RoleAdmin  UserRole = "admin"
	RoleEditor UserRole = "editor"
	RoleViewer UserRole = "viewer"
)

type User struct {
	ID           uuid.UUID `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"` // Never expose in JSON
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type UserOrganization struct {
	UserID    uuid.UUID `json:"user_id"`
	OrgID     uuid.UUID `json:"org_id"`
	Role      UserRole  `json:"role"`
	CreatedAt time.Time `json:"created_at"`
}

type UserWithOrgs struct {
	User         *User              `json:"user"`
	Organizations []UserOrganization `json:"organizations"`
}

func (r UserRole) IsValid() bool {
	return r == RoleAdmin || r == RoleEditor || r == RoleViewer
}

func (r UserRole) CanWrite() bool {
	return r == RoleAdmin || r == RoleEditor
}

func (r UserRole) CanDelete() bool {
	return r == RoleAdmin
}

