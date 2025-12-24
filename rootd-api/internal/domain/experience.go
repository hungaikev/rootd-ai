package domain

import (
	"time"

	"github.com/google/uuid"
)

// ExperienceType represents the type of experience
type ExperienceType string

const (
	ExperienceTypeSurvey    ExperienceType = "SURVEY"
	ExperienceTypeForm      ExperienceType = "FORM"
	ExperienceTypeInterview ExperienceType = "INTERVIEW"
	ExperienceTypePoll      ExperienceType = "POLL"
)

// IsValid checks if the experience type is valid
func (et ExperienceType) IsValid() bool {
	return et == ExperienceTypeSurvey ||
		et == ExperienceTypeForm ||
		et == ExperienceTypeInterview ||
		et == ExperienceTypePoll
}

// ExperienceStatus represents the status of an experience
type ExperienceStatus string

const (
	ExperienceStatusDraft     ExperienceStatus = "DRAFT"
	ExperienceStatusPublished ExperienceStatus = "PUBLISHED"
	ExperienceStatusArchived  ExperienceStatus = "ARCHIVED"
	ExperienceStatusClosed    ExperienceStatus = "CLOSED"
)

// IsValid checks if the experience status is valid
func (es ExperienceStatus) IsValid() bool {
	return es == ExperienceStatusDraft ||
		es == ExperienceStatusPublished ||
		es == ExperienceStatusArchived ||
		es == ExperienceStatusClosed
}

// Experience represents an experience entity (survey, form, interview, poll)
type Experience struct {
	ID               uuid.UUID              `json:"id"`
	ProjectID        uuid.UUID              `json:"project_id"`
	Type             ExperienceType         `json:"type"`
	Title            string                 `json:"title"`
	Description      string                 `json:"description"`
	Status           ExperienceStatus       `json:"status"`
	SchemaVersion    int                    `json:"schema_version"`
	IsConversational bool                   `json:"is_conversational"`
	ShortCode        *string                `json:"short_code,omitempty"`
	Settings         *ExperienceSettings    `json:"settings,omitempty"`
	UIConfig         map[string]interface{} `json:"ui_config,omitempty"`
	PublishedAt      *time.Time             `json:"published_at,omitempty"`
	ArchivedAt       *time.Time             `json:"archived_at,omitempty"`
	ClosedAt         *time.Time             `json:"closed_at,omitempty"`
	CreatedAt        time.Time              `json:"created_at"`
	UpdatedAt        time.Time              `json:"updated_at"`
}

// ExperienceSettings represents experience-specific settings
type ExperienceSettings struct {
	// Submission Settings
	AllowMultipleSubmissions bool `json:"allow_multiple_submissions"`
	RequireAuthentication    bool `json:"require_authentication"`
	CollectEmail             bool `json:"collect_email"`
	CollectRespondentInfo    bool `json:"collect_respondent_info"`

	// UI/UX Settings
	ShowProgressBar        bool   `json:"show_progress_bar"`
	ShowQuestionNumbers    bool   `json:"show_question_numbers"`
	AllowBackNavigation    bool   `json:"allow_back_navigation"`
	RandomizeQuestionOrder bool   `json:"randomize_question_order"`
	CustomCSS              string `json:"custom_css,omitempty"`
	ThemeID                string `json:"theme_id,omitempty"`

	// Completion Settings
	RedirectURL        string `json:"redirect_url,omitempty"`
	CompletionMessage  string `json:"completion_message,omitempty"`
	ShowCompletionPage bool   `json:"show_completion_page"`

	// Notification Settings
	NotificationEmail   string `json:"notification_email,omitempty"`
	NotificationWebhook string `json:"notification_webhook,omitempty"`
	NotifyOnSubmission  bool   `json:"notify_on_submission"`
	NotifyOnCompletion  bool   `json:"notify_on_completion"`

	// Access & Security
	AccessPolicy      *ExperienceAccessPolicy `json:"access_policy,omitempty"`
	RequireConsent    bool                    `json:"require_consent"`
	PrivacyPolicyURL  string                  `json:"privacy_policy_url,omitempty"`
	TermsOfServiceURL string                  `json:"terms_of_service_url,omitempty"`

	// Embedding
	EmbedSettings *ExperienceEmbedSettings `json:"embed_settings,omitempty"`

	// Scheduling
	StartDate *time.Time `json:"start_date,omitempty"`
	EndDate   *time.Time `json:"end_date,omitempty"`
	Timezone  string     `json:"timezone,omitempty"`

	// Response Limits
	MaxResponses              int `json:"max_responses,omitempty"`
	MaxResponsesPerRespondent int `json:"max_responses_per_respondent,omitempty"`

	// Analytics & Tracking
	EnableAnalytics bool   `json:"enable_analytics"`
	TrackingCode    string `json:"tracking_code,omitempty"`

	// Custom Metadata
	Metadata map[string]interface{} `json:"metadata,omitempty"`
}

// ExperienceEmbedSettings represents settings for embedded experiences
type ExperienceEmbedSettings struct {
	AllowEmbedding bool     `json:"allow_embedding"`
	AllowedDomains []string `json:"allowed_domains,omitempty"`
	Height         int      `json:"height,omitempty"`
	Width          int      `json:"width,omitempty"`
	ShowBranding   bool     `json:"show_branding"`
	CustomCSS      string   `json:"custom_css,omitempty"`
	AutoResize     bool     `json:"auto_resize"`
}

// ExperienceAccessPolicy represents the access policy for an experience
type ExperienceAccessPolicy struct {
	PolicyType         string              `json:"policy_type"` // "public", "token_gated", "wallet_gated", "invite_only"
	TokenRequirements  *TokenRequirements  `json:"token_requirements,omitempty"`
	WalletRequirements *WalletRequirements `json:"wallet_requirements,omitempty"`
	InviteOnlySettings *InviteOnlySettings `json:"invite_only_settings,omitempty"`
}

// TokenRequirements represents token-gated access requirements (Web3)
type TokenRequirements struct {
	Chain          string   `json:"chain"`           // "ethereum", "polygon", "solana", etc.
	TokenAddresses []string `json:"token_addresses"` // Contract addresses
	MinimumBalance int      `json:"minimum_balance"` // Minimum token balance required
	TokenType      string   `json:"token_type"`      // "ERC20", "ERC721", "ERC1155", "SPL", etc.
}

// WalletRequirements represents wallet requirements for access
type WalletRequirements struct {
	RequiredWalletTypes []string `json:"required_wallet_types"` // "metamask", "walletconnect", "phantom", etc.
	RequireVerification bool     `json:"require_verification"`
}

// InviteOnlySettings represents invite-only access settings
type InviteOnlySettings struct {
	RequireInviteCode bool     `json:"require_invite_code"`
	InviteCodes       []string `json:"invite_codes,omitempty"`
	MaxUsesPerCode    int      `json:"max_uses_per_code,omitempty"`
}

// CreateExperienceRequest represents request to create an experience
type CreateExperienceRequest struct {
	ProjectID        uuid.UUID              `json:"project_id"`
	Type             ExperienceType         `json:"type"`
	Title            string                 `json:"title"`
	Description      string                 `json:"description"`
	IsConversational bool                   `json:"is_conversational"`
	Settings         *ExperienceSettings    `json:"settings,omitempty"`
	UIConfig         map[string]interface{} `json:"ui_config,omitempty"`
}

// UpdateExperienceRequest represents request to update an experience
type UpdateExperienceRequest struct {
	Title            *string                `json:"title,omitempty"`
	Description      *string                `json:"description,omitempty"`
	Status           *ExperienceStatus      `json:"status,omitempty"`
	IsConversational *bool                  `json:"is_conversational,omitempty"`
	Settings         *ExperienceSettings    `json:"settings,omitempty"`
	UIConfig         map[string]interface{} `json:"ui_config,omitempty"`
}

// UpdateExperienceSettingsRequest represents request to update experience settings
type UpdateExperienceSettingsRequest struct {
	AllowMultipleSubmissions *bool                   `json:"allow_multiple_submissions,omitempty"`
	RequireAuthentication    *bool                   `json:"require_authentication,omitempty"`
	CollectEmail             *bool                   `json:"collect_email,omitempty"`
	ShowProgressBar          *bool                   `json:"show_progress_bar,omitempty"`
	CustomCSS                *string                 `json:"custom_css,omitempty"`
	RedirectURL              *string                 `json:"redirect_url,omitempty"`
	NotificationEmail        *string                 `json:"notification_email,omitempty"`
	AccessPolicy             *ExperienceAccessPolicy `json:"access_policy,omitempty"`
}
