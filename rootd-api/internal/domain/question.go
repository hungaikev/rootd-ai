package domain

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/google/uuid"
)

type QuestionType string

const (
	// Text Types
	QuestionTypeShortText QuestionType = "short_text"
	QuestionTypeLongText  QuestionType = "long_text"
	QuestionTypeText      QuestionType = "text" // Legacy alias for short_text

	// Single Selection
	QuestionTypeSingleSelect QuestionType = "single_select"
	QuestionTypeRadio        QuestionType = "radio"
	QuestionTypeDropdown     QuestionType = "dropdown"
	QuestionTypeYesNo        QuestionType = "yes_no"
	QuestionTypeTrueFalse    QuestionType = "true_false"
	QuestionTypeToggle       QuestionType = "toggle"
	// Legacy aliases
	QuestionTypeMultipleChoice QuestionType = "multiple_choice" // Alias for single_select
	QuestionTypeSingleChoice   QuestionType = "single_choice"   // Alias for single_select

	// Multiple Selection
	QuestionTypeMultiSelect QuestionType = "multi_select"
	QuestionTypeCheckbox    QuestionType = "checkbox"
	QuestionTypeChips       QuestionType = "chips"

	// Rating & Scale
	QuestionTypeRating      QuestionType = "rating"
	QuestionTypeLikertScale QuestionType = "likert"
	QuestionTypeLikert      QuestionType = "likert" // Preferred name
	QuestionTypeNPSScore    QuestionType = "nps"
	QuestionTypeNPS         QuestionType = "nps" // Preferred name
	QuestionTypeStarRating  QuestionType = "star_rating"
	QuestionTypeSlider      QuestionType = "slider"

	// Date & Time
	QuestionTypeDate     QuestionType = "date"
	QuestionTypeTime     QuestionType = "time"
	QuestionTypeDateTime QuestionType = "datetime"
	// Legacy aliases
	QuestionTypeDatePicker QuestionType = "date_picker" // Alias for date
	QuestionTypeTimePicker QuestionType = "time_picker" // Alias for time

	// File & Media
	QuestionTypeFile  QuestionType = "file"
	QuestionTypeImage QuestionType = "image"
	// Legacy aliases
	QuestionTypeFileUpload  QuestionType = "file_upload"  // Alias for file
	QuestionTypeImageUpload QuestionType = "image_upload" // Alias for image

	// Advanced Input
	QuestionTypeEmail      QuestionType = "email"
	QuestionTypePhone      QuestionType = "phone"
	QuestionTypeURL        QuestionType = "url"
	QuestionTypeNumber     QuestionType = "number"
	QuestionTypeCurrency   QuestionType = "currency"
	QuestionTypePercentage QuestionType = "percentage"
	QuestionTypeOTP        QuestionType = "otp"

	// Location & Address
	QuestionTypeAddress    QuestionType = "address"
	QuestionTypeGeoPoint   QuestionType = "geo_point"
	QuestionTypeCountry    QuestionType = "country"
	QuestionTypePostalCode QuestionType = "postal_code"

	// Complex Types
	QuestionTypeRanking  QuestionType = "ranking"
	QuestionTypeMatrix   QuestionType = "matrix"
	QuestionTypeTable    QuestionType = "table"
	QuestionTypeRepeater QuestionType = "repeater"
	QuestionTypeGroup    QuestionType = "group"
	QuestionTypeSection  QuestionType = "section"

	// Specialized
	QuestionTypeContactInfo QuestionType = "contact_info"
	QuestionTypeConsent     QuestionType = "consent"
	QuestionTypeHidden      QuestionType = "hidden"
	QuestionTypePayment     QuestionType = "payment"
	QuestionTypeSignature   QuestionType = "signature"
	QuestionTypeVoice       QuestionType = "voice"
)

// IsValid checks if the question type is valid
func (qt QuestionType) IsValid() bool {
	validTypes := []QuestionType{
		// Text types
		QuestionTypeShortText, QuestionTypeLongText, QuestionTypeText,
		// Single selection
		QuestionTypeSingleSelect, QuestionTypeRadio, QuestionTypeDropdown,
		QuestionTypeYesNo, QuestionTypeTrueFalse, QuestionTypeToggle,
		QuestionTypeMultipleChoice, QuestionTypeSingleChoice, // Legacy
		// Multiple selection
		QuestionTypeMultiSelect, QuestionTypeCheckbox, QuestionTypeChips,
		// Rating & scale
		QuestionTypeRating, QuestionTypeLikert, QuestionTypeLikertScale, // LikertScale is legacy
		QuestionTypeNPS, QuestionTypeNPSScore, // NPSScore is legacy
		QuestionTypeStarRating, QuestionTypeSlider,
		// Date & time
		QuestionTypeDate, QuestionTypeTime, QuestionTypeDateTime,
		QuestionTypeDatePicker, QuestionTypeTimePicker, // Legacy
		// File & media
		QuestionTypeFile, QuestionTypeImage,
		QuestionTypeFileUpload, QuestionTypeImageUpload, // Legacy
		// Advanced input
		QuestionTypeEmail, QuestionTypePhone, QuestionTypeURL,
		QuestionTypeNumber, QuestionTypeCurrency, QuestionTypePercentage, QuestionTypeOTP,
		// Location
		QuestionTypeAddress, QuestionTypeGeoPoint, QuestionTypeCountry, QuestionTypePostalCode,
		// Complex types
		QuestionTypeRanking, QuestionTypeMatrix, QuestionTypeTable,
		QuestionTypeRepeater, QuestionTypeGroup, QuestionTypeSection,
		// Specialized
		QuestionTypeContactInfo, QuestionTypeConsent, QuestionTypeHidden,
		QuestionTypePayment, QuestionTypeSignature, QuestionTypeVoice,
	}
	for _, vt := range validTypes {
		if qt == vt {
			return true
		}
	}
	return false
}

// RequiresOptions returns true if the question type requires options
func (qt QuestionType) RequiresOptions() bool {
	return qt == QuestionTypeSingleSelect || qt == QuestionTypeMultiSelect ||
		qt == QuestionTypeRadio || qt == QuestionTypeDropdown ||
		qt == QuestionTypeCheckbox || qt == QuestionTypeChips ||
		qt == QuestionTypeLikert || qt == QuestionTypeRanking ||
		qt == QuestionTypeCountry || qt == QuestionTypeMatrix ||
		// Legacy support
		qt == QuestionTypeMultipleChoice || qt == QuestionTypeSingleChoice ||
		qt == QuestionTypeLikertScale
}

// SupportsMultipleSelection returns true if multiple answers are allowed
func (qt QuestionType) SupportsMultipleSelection() bool {
	return qt == QuestionTypeCheckbox || qt == QuestionTypeMultiSelect ||
		qt == QuestionTypeChips || qt == QuestionTypeMatrix ||
		qt == QuestionTypeTable || qt == QuestionTypeRepeater
}

// Option represents an option for select-type questions
type Option struct {
	Key              string                 `json:"key"`
	Label            string                 `json:"label"`
	Description      string                 `json:"description,omitempty"`
	Order            int                    `json:"order"`
	Disabled         bool                   `json:"disabled"`
	Icon             string                 `json:"icon,omitempty"`
	Color            string                 `json:"color,omitempty"`
	Metadata         map[string]interface{} `json:"metadata,omitempty"`
	ConditionalLogic map[string]interface{} `json:"conditional_logic,omitempty"`
	Translations     map[string]string      `json:"translations,omitempty"`
}

// QuestionLogic represents conditional logic for questions
type QuestionLogic struct {
	ShowIf        map[string]interface{} `json:"show_if,omitempty"`
	HideIf        map[string]interface{} `json:"hide_if,omitempty"`
	ComputedValue string                 `json:"computed_value,omitempty"`
}

type Question struct {
	ID           uuid.UUID    `json:"id"`
	ExperienceID uuid.UUID    `json:"experience_id"`
	Type         QuestionType `json:"type"`
	Title        string       `json:"title"`       // Primary question text (replaces text_prompt)
	TextPrompt   string       `json:"text_prompt"` // Legacy field, maps to title
	Description  string       `json:"description,omitempty"`
	Required     bool         `json:"required"`
	Order        int          `json:"order"`         // Display order (replaces display_order)
	DisplayOrder int          `json:"display_order"` // Legacy field, maps to order

	// Options - can be []Option (new) or []interface{} (legacy)
	Options interface{} `json:"options"` // []Option or []interface{} for backward compatibility

	// Configuration
	Config        interface{}              `json:"config,omitempty"` // Type-specific config
	Logic         *QuestionLogic           `json:"logic,omitempty"`
	Translations  map[string]string        `json:"translations,omitempty"`
	Validation    *ValidationRules         `json:"validation,omitempty"`
	Accessibility *Accessibility           `json:"accessibility,omitempty"`
	Analytics     *QuestionAnalyticsConfig `json:"analytics,omitempty"`
	Security      *SecurityRules           `json:"security,omitempty"`
	Styling       *QuestionStyling         `json:"styling,omitempty"`
	HelpText      string                   `json:"help_text,omitempty"`
	ErrorMessages map[string]string        `json:"error_messages,omitempty"`
	DefaultValue  interface{}              `json:"default_value,omitempty"`
	Placeholder   string                   `json:"placeholder,omitempty"`
	Disabled      bool                     `json:"disabled"`
	Hidden        bool                     `json:"hidden"`
	ReadOnly      bool                     `json:"read_only"`

	// Legacy fields
	AIConfig map[string]interface{} `json:"ai_config,omitempty"` // Legacy AI config

	// Metadata
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// Helper methods for type-safe config access

// GetConfigAs safely extracts config as specified type using JSON marshal/unmarshal
func (q *Question) GetConfigAs(target interface{}) error {
	if q.Config == nil {
		return nil // Return nil error, target will be zero value
	}

	data, err := json.Marshal(q.Config)
	if err != nil {
		return err
	}
	return json.Unmarshal(data, target)
}

// Type-specific config getters

// ShortTextConfig returns the config as ShortText, or error if wrong type
func (q *Question) ShortTextConfig() (*ShortText, error) {
	if q.Type != QuestionTypeShortText && q.Type != QuestionTypeText {
		return nil, fmt.Errorf("question type is %s, not short_text", q.Type)
	}
	config := &ShortText{}
	if err := q.GetConfigAs(config); err != nil {
		return nil, err
	}
	return config, nil
}

// LongTextConfig returns the config as LongText, or error if wrong type
func (q *Question) LongTextConfig() (*LongText, error) {
	if q.Type != QuestionTypeLongText {
		return nil, fmt.Errorf("question type is %s, not long_text", q.Type)
	}
	config := &LongText{}
	if err := q.GetConfigAs(config); err != nil {
		return nil, err
	}
	return config, nil
}

// EmailConfig returns the config as Email, or error if wrong type
func (q *Question) EmailConfig() (*Email, error) {
	if q.Type != QuestionTypeEmail {
		return nil, fmt.Errorf("question type is %s, not email", q.Type)
	}
	config := &Email{}
	if err := q.GetConfigAs(config); err != nil {
		return nil, err
	}
	return config, nil
}

// PhoneConfig returns the config as Phone, or error if wrong type
func (q *Question) PhoneConfig() (*Phone, error) {
	if q.Type != QuestionTypePhone {
		return nil, fmt.Errorf("question type is %s, not phone", q.Type)
	}
	config := &Phone{}
	if err := q.GetConfigAs(config); err != nil {
		return nil, err
	}
	return config, nil
}

// NumberConfig returns the config as Number, or error if wrong type
func (q *Question) NumberConfig() (*Number, error) {
	if q.Type != QuestionTypeNumber {
		return nil, fmt.Errorf("question type is %s, not number", q.Type)
	}
	config := &Number{}
	if err := q.GetConfigAs(config); err != nil {
		return nil, err
	}
	return config, nil
}

// RatingConfig returns the config as Rating, or error if wrong type
func (q *Question) RatingConfig() (*Rating, error) {
	if q.Type != QuestionTypeRating {
		return nil, fmt.Errorf("question type is %s, not rating", q.Type)
	}
	config := &Rating{}
	if err := q.GetConfigAs(config); err != nil {
		return nil, err
	}
	return config, nil
}

// SingleSelectConfig returns the config as SingleSelect, or error if wrong type
func (q *Question) SingleSelectConfig() (*SingleSelect, error) {
	if q.Type != QuestionTypeSingleSelect && q.Type != QuestionTypeMultipleChoice && q.Type != QuestionTypeSingleChoice {
		return nil, fmt.Errorf("question type is %s, not single_select", q.Type)
	}
	config := &SingleSelect{}
	if err := q.GetConfigAs(config); err != nil {
		return nil, err
	}
	return config, nil
}

// MultiSelectConfig returns the config as MultiSelect, or error if wrong type
func (q *Question) MultiSelectConfig() (*MultiSelect, error) {
	if q.Type != QuestionTypeMultiSelect && q.Type != QuestionTypeCheckbox {
		return nil, fmt.Errorf("question type is %s, not multi_select", q.Type)
	}
	config := &MultiSelect{}
	if err := q.GetConfigAs(config); err != nil {
		return nil, err
	}
	return config, nil
}

// ValidateConfig ensures config matches question type (basic validation)
func (q *Question) ValidateConfig() error {
	if q.Config == nil {
		return nil // Config is optional
	}

	// Check if config is empty (empty map/object)
	if configMap, ok := q.Config.(map[string]interface{}); ok {
		if len(configMap) == 0 {
			return nil // Empty config is valid (will use defaults)
		}
	}

	// Basic type checking - ensure config structure matches question type
	switch q.Type {
	case QuestionTypeShortText, QuestionTypeText:
		_, err := q.ShortTextConfig()
		return err
	case QuestionTypeLongText:
		_, err := q.LongTextConfig()
		return err
	case QuestionTypeEmail:
		_, err := q.EmailConfig()
		return err
	case QuestionTypePhone:
		_, err := q.PhoneConfig()
		return err
	case QuestionTypeNumber:
		_, err := q.NumberConfig()
		return err
	case QuestionTypeRating:
		_, err := q.RatingConfig()
		return err
	case QuestionTypeSingleSelect, QuestionTypeMultipleChoice, QuestionTypeSingleChoice:
		_, err := q.SingleSelectConfig()
		return err
	case QuestionTypeMultiSelect, QuestionTypeCheckbox:
		_, err := q.MultiSelectConfig()
		return err
	// Add more cases as needed
	default:
		return nil // Unknown types are allowed (for extensibility)
	}
}

// QuestionConfig represents type-specific configuration for questions
// This is a marker interface - actual configs are type-specific structs below
type QuestionConfig interface{}

// Config structs (without Config suffix for cleaner API)
// ShortText represents configuration for short text questions
type ShortText struct {
	MinLength      *int   `json:"min_length,omitempty"`
	MaxLength      *int   `json:"max_length,omitempty"`
	Placeholder    string `json:"placeholder,omitempty"`
	Pattern        string `json:"pattern,omitempty"`
	Multiline      bool   `json:"multiline"`
	Autocomplete   string `json:"autocomplete,omitempty"`
	InputMode      string `json:"input_mode,omitempty"`
	Spellcheck     bool   `json:"spellcheck"`
	CaseSensitive  bool   `json:"case_sensitive"`
	TrimWhitespace bool   `json:"trim_whitespace"`
}

// LongText represents configuration for long text questions
type LongText struct {
	MinLength      int    `json:"min_length,omitempty"`
	MaxLength      int    `json:"max_length,omitempty"`
	Placeholder    string `json:"placeholder,omitempty"`
	Rows           int    `json:"rows,omitempty"`
	Spellcheck     bool   `json:"spellcheck"`
	TrimWhitespace bool   `json:"trim_whitespace"`
}

// Email represents configuration for email questions
type Email struct {
	Placeholder    string   `json:"placeholder,omitempty"`
	RequireDomain  string   `json:"require_domain,omitempty"`
	BlockedDomains []string `json:"blocked_domains,omitempty"`
	VerifyEmail    bool     `json:"verify_email"`
	Autocomplete   string   `json:"autocomplete,omitempty"`
}

// Phone represents configuration for phone questions
type Phone struct {
	Placeholder    string `json:"placeholder,omitempty"`
	Format         string `json:"format,omitempty"`
	CountryCode    string `json:"country_code,omitempty"`
	RequireCountry bool   `json:"require_country"`
	ValidateFormat bool   `json:"validate_format"`
}

// URL represents configuration for URL questions
type URL struct {
	Placeholder      string   `json:"placeholder,omitempty"`
	RequireProtocol  bool     `json:"require_protocol"`
	AllowedProtocols []string `json:"allowed_protocols,omitempty"`
	ValidateURL      bool     `json:"validate_url"`
}

// Number represents configuration for number questions
type Number struct {
	Min                *float64 `json:"min,omitempty"`
	Max                *float64 `json:"max,omitempty"`
	Step               float64  `json:"step,omitempty"`
	DecimalPlaces      int      `json:"decimal_places,omitempty"`
	Placeholder        string   `json:"placeholder,omitempty"`
	Prefix             string   `json:"prefix,omitempty"`
	Suffix             string   `json:"suffix,omitempty"`
	ThousandsSeparator string   `json:"thousands_separator,omitempty"`
}

// Currency represents configuration for currency questions
type Currency struct {
	Min           *float64 `json:"min,omitempty"`
	Max           *float64 `json:"max,omitempty"`
	Step          float64  `json:"step,omitempty"`
	Currency      string   `json:"currency"`
	Placeholder   string   `json:"placeholder,omitempty"`
	ShowSymbol    bool     `json:"show_symbol"`
	DecimalPlaces int      `json:"decimal_places,omitempty"`
}

// Percentage represents configuration for percentage questions
type Percentage struct {
	Min         *float64 `json:"min,omitempty"`
	Max         *float64 `json:"max,omitempty"`
	Step        float64  `json:"step,omitempty"`
	Placeholder string   `json:"placeholder,omitempty"`
	ShowSymbol  bool     `json:"show_symbol"`
}

// Rating represents configuration for rating questions
type Rating struct {
	Min             int      `json:"min"`
	Max             int      `json:"max"`
	Step            int      `json:"step,omitempty"`
	Icon            string   `json:"icon,omitempty"`
	Labels          []string `json:"labels,omitempty"`
	ShowLabels      bool     `json:"show_labels"`
	AllowHalfRating bool     `json:"allow_half_rating"`
}

// NPS represents configuration for NPS questions
type NPS struct {
	Min              int      `json:"min"`
	Max              int      `json:"max"`
	Labels           []string `json:"labels,omitempty"`
	ShowLabels       bool     `json:"show_labels"`
	FollowUpQuestion string   `json:"follow_up_question,omitempty"`
}

// Likert represents configuration for Likert scale questions
type Likert struct {
	Scale        int      `json:"scale"`
	Labels       []string `json:"labels,omitempty"`
	ShowLabels   bool     `json:"show_labels"`
	AllowNeutral bool     `json:"allow_neutral"`
	NeutralLabel string   `json:"neutral_label,omitempty"`
}

// Date represents configuration for date questions
type Date struct {
	Min             *time.Time `json:"min,omitempty"`
	Max             *time.Time `json:"max,omitempty"`
	Format          string     `json:"format,omitempty"`
	Placeholder     string     `json:"placeholder,omitempty"`
	RequireFuture   bool       `json:"require_future"`
	RequirePast     bool       `json:"require_past"`
	DisableWeekends bool       `json:"disable_weekends"`
}

// Time represents configuration for time questions
type Time struct {
	Min         *time.Time `json:"min,omitempty"`
	Max         *time.Time `json:"max,omitempty"`
	Format      string     `json:"format,omitempty"`
	Placeholder string     `json:"placeholder,omitempty"`
	Step        *int       `json:"step,omitempty"`
	Use24Hour   bool       `json:"use_24_hour"`
}

// DateTime represents configuration for datetime questions
type DateTime struct {
	Min             *time.Time `json:"min,omitempty"`
	Max             *time.Time `json:"max,omitempty"`
	Format          string     `json:"format,omitempty"`
	Placeholder     string     `json:"placeholder,omitempty"`
	RequireFuture   bool       `json:"require_future"`
	RequirePast     bool       `json:"require_past"`
	DisableWeekends bool       `json:"disable_weekends"`
	Use24Hour       bool       `json:"use_24_hour"`
}

// SingleSelect represents configuration for single select questions
type SingleSelect struct {
	Options        []*Option `json:"options"`
	AllowOther     bool      `json:"allow_other"`
	OtherLabel     string    `json:"other_label,omitempty"`
	RandomizeOrder bool      `json:"randomize_order"`
	ShowAsDropdown bool      `json:"show_as_dropdown"`
	Required       bool      `json:"required"`
}

// MultiSelect represents configuration for multi-select questions
type MultiSelect struct {
	Options        []*Option `json:"options"`
	MinSelections  *int      `json:"min_selections,omitempty"`
	MaxSelections  *int      `json:"max_selections,omitempty"`
	AllowOther     bool      `json:"allow_other"`
	OtherLabel     string    `json:"other_label,omitempty"`
	RandomizeOrder bool      `json:"randomize_order"`
	ShowAsDropdown bool      `json:"show_as_dropdown"`
}

// File represents configuration for file upload questions
type File struct {
	MaxFileSize       int64    `json:"max_file_size,omitempty"`
	AllowedTypes      []string `json:"allowed_types,omitempty"`
	MaxFiles          *int     `json:"max_files,omitempty"`
	RequirePreview    bool     `json:"require_preview"`
	CompressImages    bool     `json:"compress_images"`
	GenerateThumbnail bool     `json:"generate_thumbnail"`
}

// Image represents configuration for image upload questions
type Image struct {
	MaxFileSize       int64    `json:"max_file_size,omitempty"`
	AllowedFormats    []string `json:"allowed_formats,omitempty"`
	MaxFiles          int      `json:"max_files,omitempty"`
	RequirePreview    bool     `json:"require_preview"`
	CompressImages    bool     `json:"compress_images"`
	GenerateThumbnail bool     `json:"generate_thumbnail"`
	MaxWidth          int      `json:"max_width,omitempty"`
	MaxHeight         int      `json:"max_height,omitempty"`
}

// Address represents configuration for address questions
type Address struct {
	Country         string   `json:"country,omitempty"`
	Format          string   `json:"format,omitempty"`
	RequiredFields  []string `json:"required_fields,omitempty"`
	ShowMap         bool     `json:"show_map"`
	ValidateAddress bool     `json:"validate_address"`
}

// Consent represents configuration for consent questions
type Consent struct {
	Text             string `json:"text"`
	Required         bool   `json:"required"`
	PrivacyPolicyURL string `json:"privacy_policy_url,omitempty"`
	TermsURL         string `json:"terms_url,omitempty"`
	MarketingConsent bool   `json:"marketing_consent"`
}

// Ranking represents configuration for ranking questions
type Ranking struct {
	Options []*Option `json:"options"`
}

// Slider represents configuration for slider questions
type Slider struct {
	Min        float64  `json:"min"`
	Max        float64  `json:"max"`
	Step       float64  `json:"step,omitempty"`
	Labels     []string `json:"labels,omitempty"`
	ShowLabels bool     `json:"show_labels"`
	ShowValue  bool     `json:"show_value"`
}

// StarRating represents configuration for star rating questions
type StarRating struct {
	MaxStars        int      `json:"max_stars"`
	AllowHalfRating bool     `json:"allow_half_rating"`
	Labels          []string `json:"labels,omitempty"`
	ShowLabels      bool     `json:"show_labels"`
}

// Additional config structs for missing question types

// Chips represents configuration for chips/tags questions
type Chips struct {
	Options         []*Option `json:"options"`
	MinSelections   int       `json:"min_selections,omitempty"`
	MaxSelections   int       `json:"max_selections,omitempty"`
	AllowCustom     bool      `json:"allow_custom"`
	MaxCustomLength int       `json:"max_custom_length,omitempty"`
	RandomizeOrder  bool      `json:"randomize_order"`
}

// Toggle represents configuration for toggle questions
type Toggle struct {
	DefaultValue bool   `json:"default_value"`
	TrueLabel    string `json:"true_label,omitempty"`
	FalseLabel   string `json:"false_label,omitempty"`
	Icon         string `json:"icon,omitempty"`
}

// Checkbox represents configuration for checkbox questions
type Checkbox struct {
	Options        []*Option `json:"options"`
	MinSelections  int       `json:"min_selections,omitempty"`
	MaxSelections  int       `json:"max_selections,omitempty"`
	AllowOther     bool      `json:"allow_other"`
	OtherLabel     string    `json:"other_label,omitempty"`
	RandomizeOrder bool      `json:"randomize_order"`
}

// Radio represents configuration for radio questions
type Radio struct {
	Options        []*Option `json:"options"`
	AllowOther     bool      `json:"allow_other"`
	OtherLabel     string    `json:"other_label,omitempty"`
	RandomizeOrder bool      `json:"randomize_order"`
	Required       bool      `json:"required"`
}

// Signature represents configuration for signature questions
type Signature struct {
	Width           int    `json:"width,omitempty"`
	Height          int    `json:"height,omitempty"`
	BackgroundColor string `json:"background_color,omitempty"`
	PenColor        string `json:"pen_color,omitempty"`
	PenWidth        int    `json:"pen_width,omitempty"`
	Format          string `json:"format,omitempty"`
}

// GeoPoint represents configuration for geolocation questions
type GeoPoint struct {
	Accuracy        int     `json:"accuracy,omitempty"`
	MaxDistance     float64 `json:"max_distance,omitempty"`
	RequireLocation bool    `json:"require_location"`
	ShowMap         bool    `json:"show_map"`
}

// Matrix represents configuration for matrix questions
type Matrix struct {
	Rows             []string `json:"rows"`
	Columns          []string `json:"columns"`
	Type             string   `json:"type"`
	RandomizeRows    bool     `json:"randomize_rows"`
	RandomizeColumns bool     `json:"randomize_columns"`
}

// TableColumn represents a column in a table question
type TableColumn struct {
	Key      string `json:"key"`
	Label    string `json:"label"`
	Type     string `json:"type"`
	Required bool   `json:"required"`
	Width    int    `json:"width,omitempty"`
}

// Table represents configuration for table questions
type Table struct {
	Columns         []*TableColumn `json:"columns"`
	MinRows         int            `json:"min_rows,omitempty"`
	MaxRows         int            `json:"max_rows,omitempty"`
	AllowAddRows    bool           `json:"allow_add_rows"`
	AllowDeleteRows bool           `json:"allow_delete_rows"`
}

// RepeaterField represents a field in a repeater question
type RepeaterField struct {
	Key      string      `json:"key"`
	Label    string      `json:"label"`
	Type     string      `json:"type"`
	Required bool        `json:"required"`
	Config   interface{} `json:"config,omitempty"`
}

// Repeater represents configuration for repeater questions
type Repeater struct {
	Fields           []*RepeaterField `json:"fields"`
	MinItems         int              `json:"min_items,omitempty"`
	MaxItems         int              `json:"max_items,omitempty"`
	AllowAddItems    bool             `json:"allow_add_items"`
	AllowDeleteItems bool             `json:"allow_delete_items"`
	ItemLabel        string           `json:"item_label,omitempty"`
}

// Group represents configuration for group questions
type Group struct {
	Title       string      `json:"title"`
	Description string      `json:"description"`
	Fields      []*Question `json:"fields"`
	Collapsible bool        `json:"collapsible"`
	Collapsed   bool        `json:"collapsed"`
}

// Section represents configuration for section questions
type Section struct {
	Title       string      `json:"title"`
	Description string      `json:"description"`
	Fields      []*Question `json:"fields"`
	Collapsible bool        `json:"collapsible"`
	Collapsed   bool        `json:"collapsed"`
}

// Hidden represents configuration for hidden questions
type Hidden struct {
	Value         interface{} `json:"value"`
	ComputedValue string      `json:"computed_value,omitempty"`
}

// OTP represents configuration for OTP questions
type OTP struct {
	Length         int    `json:"length"`
	Type           string `json:"type"`
	ExpiryMinutes  int    `json:"expiry_minutes"`
	ResendCooldown int    `json:"resend_cooldown"`
	MaxAttempts    int    `json:"max_attempts"`
}

// Payment represents configuration for payment questions
type Payment struct {
	Amount         float64  `json:"amount"`
	Currency       string   `json:"currency"`
	Description    string   `json:"description"`
	PaymentMethods []string `json:"payment_methods"`
	RequireReceipt bool     `json:"require_receipt"`
	TaxInclusive   bool     `json:"tax_inclusive"`
}

// Supporting structs for Question model

// Accessibility represents accessibility configuration
type Accessibility struct {
	ARIALabel       string `json:"aria_label,omitempty"`
	ARIADescribedBy string `json:"aria_described_by,omitempty"`
	ARIARequired    bool   `json:"aria_required"`
	ARIADisabled    bool   `json:"aria_disabled"`
	ARIASetSize     *int   `json:"aria_setsize,omitempty"`
	ARIAPosInSet    *int   `json:"aria_posinset,omitempty"`
	ARIACurrent     string `json:"aria_current,omitempty"`

	// Screen reader support
	ScreenReaderText string `json:"screen_reader_text,omitempty"`
	Instructions     string `json:"instructions,omitempty"`

	// Keyboard navigation
	TabIndex         *int   `json:"tab_index,omitempty"`
	KeyboardShortcut string `json:"keyboard_shortcut,omitempty"`

	// Focus management
	AutoFocus  bool `json:"auto_focus"`
	FocusOrder *int `json:"focus_order,omitempty"`

	// High contrast support
	HighContrastMode bool `json:"high_contrast_mode"`

	// Language support
	Language  string `json:"language,omitempty"`
	Direction string `json:"direction,omitempty"` // ltr, rtl
}

// QuestionAnalyticsConfig represents analytics configuration
type QuestionAnalyticsConfig struct {
	TrackInteractions bool             `json:"track_interactions"`
	TrackTimeSpent    bool             `json:"track_time_spent"`
	TrackAbandonment  bool             `json:"track_abandonment"`
	TrackErrors       bool             `json:"track_errors"`
	CustomEvents      []CustomEvent    `json:"custom_events,omitempty"`
	ConversionGoals   []ConversionGoal `json:"conversion_goals,omitempty"`
	HeatmapTracking   bool             `json:"heatmap_tracking"`
	SessionRecording  bool             `json:"session_recording"`
	ABTesting         *ABTest          `json:"ab_testing,omitempty"`
}

// CustomEvent represents a custom analytics event
type CustomEvent struct {
	Name       string                 `json:"name"`
	Trigger    string                 `json:"trigger"` // on_focus, on_blur, on_change, etc.
	Properties map[string]interface{} `json:"properties,omitempty"`
	Conditions map[string]interface{} `json:"conditions,omitempty"`
}

// ConversionGoal represents a conversion tracking goal
type ConversionGoal struct {
	Name       string                 `json:"name"`
	Type       string                 `json:"type"` // completion, click, value_threshold
	Value      *float64               `json:"value,omitempty"`
	Conditions map[string]interface{} `json:"conditions,omitempty"`
	Weight     float64                `json:"weight"` // goal importance
}

// ABTest represents A/B testing configuration
type ABTest struct {
	TestID       string             `json:"test_id"`
	Variants     []ABVariant        `json:"variants"`
	TrafficSplit map[string]float64 `json:"traffic_split"`
	StartDate    *time.Time         `json:"start_date,omitempty"`
	EndDate      *time.Time         `json:"end_date,omitempty"`
	Goals        []string           `json:"goals"` // conversion goal names
}

// ABVariant represents an A/B test variant
type ABVariant struct {
	Name      string                 `json:"name"`
	Config    map[string]interface{} `json:"config"`
	Weight    float64                `json:"weight"`
	IsControl bool                   `json:"is_control"`
}

// SecurityRules represents security configuration
type SecurityRules struct {
	SanitizeInput         bool       `json:"sanitize_input"`
	PreventXSS            bool       `json:"prevent_xss"`
	PreventSQLInjection   bool       `json:"prevent_sql_injection"`
	EncryptSensitive      bool       `json:"encrypt_sensitive"`
	RequireAuth           bool       `json:"require_auth"`
	RateLimit             *RateLimit `json:"rate_limit,omitempty"`
	IPWhitelist           []string   `json:"ip_whitelist,omitempty"`
	IPBlacklist           []string   `json:"ip_blacklist,omitempty"`
	GeoRestrictions       []string   `json:"geo_restrictions,omitempty"`
	DeviceRestrictions    []string   `json:"device_restrictions,omitempty"`
	ContentSecurityPolicy string     `json:"content_security_policy,omitempty"`
}

// RateLimit represents rate limiting configuration
type RateLimit struct {
	MaxPerMinute int `json:"max_per_minute"`
	MaxPerHour   int `json:"max_per_hour"`
	MaxPerDay    int `json:"max_per_day"`
	MaxPerIP     int `json:"max_per_ip"`
	MaxPerUser   int `json:"max_per_user"`
}

// QuestionStyling represents styling configuration
type QuestionStyling struct {
	// Layout
	Width     string `json:"width,omitempty"`
	Height    string `json:"height,omitempty"`
	Margin    string `json:"margin,omitempty"`
	Padding   string `json:"padding,omitempty"`
	Alignment string `json:"alignment,omitempty"` // left, center, right

	// Colors
	BackgroundColor string `json:"background_color,omitempty"`
	TextColor       string `json:"text_color,omitempty"`
	BorderColor     string `json:"border_color,omitempty"`
	FocusColor      string `json:"focus_color,omitempty"`
	ErrorColor      string `json:"error_color,omitempty"`

	// Typography
	FontFamily string `json:"font_family,omitempty"`
	FontSize   string `json:"font_size,omitempty"`
	FontWeight string `json:"font_weight,omitempty"`
	LineHeight string `json:"line_height,omitempty"`

	// Borders and effects
	BorderWidth  string   `json:"border_width,omitempty"`
	BorderRadius string   `json:"border_radius,omitempty"`
	BoxShadow    string   `json:"box_shadow,omitempty"`
	Opacity      *float64 `json:"opacity,omitempty"`

	// Responsive design
	MobileStyles  map[string]string `json:"mobile_styles,omitempty"`
	TabletStyles  map[string]string `json:"tablet_styles,omitempty"`
	DesktopStyles map[string]string `json:"desktop_styles,omitempty"`

	// Custom CSS
	CustomCSS      string `json:"custom_css,omitempty"`
	CustomCSSClass string `json:"custom_css_class,omitempty"`

	// Animation
	AnimationType     string `json:"animation_type,omitempty"`
	AnimationDuration string `json:"animation_duration,omitempty"`
	AnimationDelay    string `json:"animation_delay,omitempty"`

	// Theme integration
	ThemeVariant   string            `json:"theme_variant,omitempty"`
	DarkModeStyles map[string]string `json:"dark_mode_styles,omitempty"`
}

// Response Models - Type-specific response structs

// TextResponse represents response for text-based questions
type TextResponse struct {
	Value     string `json:"value"`
	Length    int    `json:"length"`
	WordCount int    `json:"word_count,omitempty"`
	Language  string `json:"language,omitempty"`
	Sentiment string `json:"sentiment,omitempty"` // positive, negative, neutral
}

// NumberResponse represents response for number-based questions
type NumberResponse struct {
	Value     float64 `json:"value"`
	Formatted string  `json:"formatted,omitempty"`
	Currency  string  `json:"currency,omitempty"`
	Unit      string  `json:"unit,omitempty"`
}

// DateResponse represents response for date/time questions
type DateResponse struct {
	Value     time.Time `json:"value"`
	Formatted string    `json:"formatted"`
	Timezone  string    `json:"timezone,omitempty"`
	Unix      int64     `json:"unix"`
}

// SelectResponse represents response for select-type questions
type SelectResponse struct {
	Values       []string `json:"values"`
	SelectedKeys []string `json:"selected_keys"`
	OtherValue   string   `json:"other_value,omitempty"`
	Count        int      `json:"count"`
}

// RatingResponse represents response for rating questions
type RatingResponse struct {
	Value      int     `json:"value"`
	MaxValue   int     `json:"max_value"`
	Label      string  `json:"label,omitempty"`
	Percentage float64 `json:"percentage"`
}

// FileInfo represents information about an uploaded file
type FileInfo struct {
	ID           string    `json:"id"`
	Name         string    `json:"name"`
	Size         int64     `json:"size"`
	Type         string    `json:"type"`
	URL          string    `json:"url"`
	ThumbnailURL string    `json:"thumbnail_url,omitempty"`
	Checksum     string    `json:"checksum"`
	UploadedAt   time.Time `json:"uploaded_at"`
}

// FileResponse represents response for file upload questions
type FileResponse struct {
	Files     []FileInfo `json:"files"`
	TotalSize int64      `json:"total_size"`
	Count     int        `json:"count"`
}

// AddressResponse represents response for address questions
type AddressResponse struct {
	Street     string  `json:"street"`
	City       string  `json:"city"`
	State      string  `json:"state"`
	PostalCode string  `json:"postal_code"`
	Country    string  `json:"country"`
	Latitude   float64 `json:"latitude,omitempty"`
	Longitude  float64 `json:"longitude,omitempty"`
	Formatted  string  `json:"formatted"`
	Validated  bool    `json:"validated"`
}

// GeoPointResponse represents response for geolocation questions
type GeoPointResponse struct {
	Latitude  float64   `json:"latitude"`
	Longitude float64   `json:"longitude"`
	Accuracy  float64   `json:"accuracy"`
	Altitude  float64   `json:"altitude,omitempty"`
	Heading   float64   `json:"heading,omitempty"`
	Speed     float64   `json:"speed,omitempty"`
	Timestamp time.Time `json:"timestamp"`
}

// MatrixResponse represents response for matrix questions
type MatrixResponse struct {
	Responses   map[string]map[string]interface{} `json:"responses"`
	RowCount    int                               `json:"row_count"`
	ColumnCount int                               `json:"column_count"`
}

// TableResponse represents response for table questions
type TableResponse struct {
	Rows        []map[string]interface{} `json:"rows"`
	RowCount    int                      `json:"row_count"`
	ColumnCount int                      `json:"column_count"`
}

// RepeaterResponse represents response for repeater questions
type RepeaterResponse struct {
	Items     []map[string]interface{} `json:"items"`
	ItemCount int                      `json:"item_count"`
	MinItems  int                      `json:"min_items"`
	MaxItems  int                      `json:"max_items"`
}

// SignatureResponse represents response for signature questions
type SignatureResponse struct {
	DataURL   string    `json:"data_url"`
	Format    string    `json:"format"`
	Width     int       `json:"width"`
	Height    int       `json:"height"`
	Timestamp time.Time `json:"timestamp"`
}

// ConsentResponse represents response for consent questions
type ConsentResponse struct {
	Consented       bool            `json:"consented"`
	Timestamp       time.Time       `json:"timestamp"`
	IPAddress       string          `json:"ip_address"`
	UserAgent       string          `json:"user_agent"`
	GranularConsent map[string]bool `json:"granular_consent,omitempty"`
}

// OTPResponse represents response for OTP questions
type OTPResponse struct {
	Code       string     `json:"code"`
	Verified   bool       `json:"verified"`
	Attempts   int        `json:"attempts"`
	ExpiresAt  time.Time  `json:"expires_at"`
	VerifiedAt *time.Time `json:"verified_at,omitempty"`
}

// PaymentResponse represents response for payment questions
type PaymentResponse struct {
	Amount         float64   `json:"amount"`
	Currency       string    `json:"currency"`
	Method         string    `json:"method"`
	TransactionID  string    `json:"transaction_id"`
	Status         string    `json:"status"`
	ProcessedAt    time.Time `json:"processed_at"`
	ReceiptURL     string    `json:"receipt_url,omitempty"`
	TaxAmount      float64   `json:"tax_amount,omitempty"`
	DiscountAmount float64   `json:"discount_amount,omitempty"`
}

// ToggleResponse represents response for toggle questions
type ToggleResponse struct {
	Value     bool      `json:"value"`
	ChangedAt time.Time `json:"changed_at"`
}

// HiddenResponse represents response for hidden questions
type HiddenResponse struct {
	Value    interface{} `json:"value"`
	Computed bool        `json:"computed"`
	Source   string      `json:"source,omitempty"`
}
