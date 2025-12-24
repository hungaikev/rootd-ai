package domain

import (
	"github.com/google/uuid"
)

type AuthContext struct {
	UserID uuid.UUID
	OrgID  uuid.UUID
	Role   UserRole
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type RegisterRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	OrgName  string `json:"org_name"`
}

type AuthResponse struct {
	Token string       `json:"token"`
	User  *User        `json:"user"`
	Org   *Organization `json:"org"`
}

