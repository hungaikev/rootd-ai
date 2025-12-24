package domain

// ValidationRules represents validation configuration for questions
type ValidationRules struct {
	Required         bool             `json:"required"`
	MinLength        *int             `json:"min_length,omitempty"`
	MaxLength        *int             `json:"max_length,omitempty"`
	MinValue         *float64         `json:"min_value,omitempty"`
	MaxValue         *float64         `json:"max_value,omitempty"`
	Pattern          string           `json:"pattern,omitempty"`
	CustomRules      []CustomRule     `json:"custom_rules,omitempty"`
	ErrorMessage     string           `json:"error_message,omitempty"`
	WarningMessage   string           `json:"warning_message,omitempty"`
	ValidateOnBlur   bool             `json:"validate_on_blur"`
	ValidateOnChange bool             `json:"validate_on_change"`
	AsyncValidation  *AsyncValidation `json:"async_validation,omitempty"`
}

// CustomRule represents a custom validation rule
type CustomRule struct {
	Name        string `json:"name"`
	Expression  string `json:"expression"` // JavaScript expression or regex
	Message     string `json:"message"`
	Severity    string `json:"severity"` // error, warning, info
	Description string `json:"description,omitempty"`
}

// AsyncValidation represents server-side validation
type AsyncValidation struct {
	Endpoint   string            `json:"endpoint"`
	Method     string            `json:"method"` // GET, POST
	Headers    map[string]string `json:"headers,omitempty"`
	Timeout    int               `json:"timeout"`     // seconds
	DebounceMs int               `json:"debounce_ms"` // debounce delay
}

