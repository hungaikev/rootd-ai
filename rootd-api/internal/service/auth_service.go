package service

import (
	"context"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/config"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type AuthService struct {
	userRepo         repository.UserRepository
	orgRepo          repository.OrganizationRepository
	jwtSecret        string
	jwtExpiration    time.Duration
}

func NewAuthService(
	userRepo repository.UserRepository,
	orgRepo repository.OrganizationRepository,
	cfg *config.Config,
) *AuthService {
	return &AuthService{
		userRepo:      userRepo,
		orgRepo:       orgRepo,
		jwtSecret:     cfg.JWT.Secret,
		jwtExpiration: time.Duration(cfg.JWT.Expiration) * time.Hour,
	}
}

func (s *AuthService) Register(ctx context.Context, req *domain.RegisterRequest) (*domain.AuthResponse, error) {
	// Check if user already exists
	existing, err := s.userRepo.GetByEmail(ctx, req.Email)
	if err != nil {
		return nil, err
	}
	if existing != nil {
		return nil, errors.New("user with this email already exists")
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	// Create user
	user := &domain.User{
		ID:           uuid.New(),
		Email:        req.Email,
		PasswordHash: string(hashedPassword),
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}

	// Create organization
	org := &domain.Organization{
		ID:          uuid.New(),
		Name:        req.OrgName,
		BillingPlan: "free",
		Settings:    make(map[string]interface{}),
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}
	if err := s.orgRepo.Create(ctx, org); err != nil {
		return nil, err
	}

	// Add user to organization as admin
	if err := s.userRepo.AddToOrganization(ctx, user.ID, org.ID, domain.RoleAdmin); err != nil {
		return nil, err
	}

	// Generate token
	token, err := s.GenerateToken(user.ID, org.ID, domain.RoleAdmin)
	if err != nil {
		return nil, err
	}

	return &domain.AuthResponse{
		Token: token,
		User:  user,
		Org:   org,
	}, nil
}

func (s *AuthService) Login(ctx context.Context, req *domain.LoginRequest) (*domain.AuthResponse, error) {
	// Get user by email
	user, err := s.userRepo.GetByEmail(ctx, req.Email)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, errors.New("invalid email or password")
	}

	// Verify password
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		return nil, errors.New("invalid email or password")
	}

	// Get user's organizations
	orgs, err := s.userRepo.GetUserOrganizations(ctx, user.ID)
	if err != nil {
		return nil, err
	}
	if len(orgs) == 0 {
		return nil, errors.New("user has no organizations")
	}

	// Use first organization (in future, allow org selection)
	firstOrg := orgs[0]
	org, err := s.orgRepo.GetByID(ctx, firstOrg.OrgID)
	if err != nil {
		return nil, err
	}
	if org == nil {
		return nil, errors.New("organization not found")
	}

	// Generate token
	token, err := s.GenerateToken(user.ID, org.ID, firstOrg.Role)
	if err != nil {
		return nil, err
	}

	return &domain.AuthResponse{
		Token: token,
		User:  user,
		Org:   org,
	}, nil
}

func (s *AuthService) GenerateToken(userID, orgID uuid.UUID, role domain.UserRole) (string, error) {
	claims := jwt.MapClaims{
		"user_id": userID.String(),
		"org_id":  orgID.String(),
		"role":    string(role),
		"exp":     time.Now().Add(s.jwtExpiration).Unix(),
		"iat":     time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.jwtSecret))
}

func (s *AuthService) ValidateToken(tokenString string) (*domain.AuthContext, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return []byte(s.jwtSecret), nil
	})

	if err != nil {
		return nil, err
	}

	if !token.Valid {
		return nil, errors.New("invalid token")
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, errors.New("invalid token claims")
	}

	userIDStr, ok := claims["user_id"].(string)
	if !ok {
		return nil, errors.New("invalid user_id in token")
	}

	orgIDStr, ok := claims["org_id"].(string)
	if !ok {
		return nil, errors.New("invalid org_id in token")
	}

	roleStr, ok := claims["role"].(string)
	if !ok {
		return nil, errors.New("invalid role in token")
	}

	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		return nil, err
	}

	orgID, err := uuid.Parse(orgIDStr)
	if err != nil {
		return nil, err
	}

	return &domain.AuthContext{
		UserID: userID,
		OrgID:  orgID,
		Role:   domain.UserRole(roleStr),
	}, nil
}

