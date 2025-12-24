import type { QuestionType } from "@/types/question"

export const QUESTION_TYPE_INFO: Record<
  QuestionType,
  {
    label: string
    description: string
    category: string
    useCases: string[]
    configFields?: string[]
    examples?: string[]
  }
> = {
  // Text Types
  short_text: {
    label: "Short Text",
    description: "Single-line text input for brief responses",
    category: "Text Input",
    useCases: ["Names", "Short answers", "Single words or phrases"],
    configFields: ["min_length", "max_length", "placeholder", "pattern", "autocomplete"],
    examples: ["What is your name?", "Enter your username"],
  },
  long_text: {
    label: "Long Text",
    description: "Multi-line text area for longer responses",
    category: "Text Input",
    useCases: ["Comments", "Feedback", "Descriptions", "Essays"],
    configFields: ["min_length", "max_length", "rows", "placeholder"],
    examples: ["Tell us about your experience", "Additional comments"],
  },
  text: {
    label: "Text (Legacy)",
    description: "Legacy alias for short text",
    category: "Text Input",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  
  // Single Selection
  single_select: {
    label: "Single Select",
    description: "Choose one option from a list",
    category: "Selection",
    useCases: ["Multiple choice questions", "Preference selection", "Category selection"],
    configFields: ["options", "allow_other", "randomize_order", "show_as_dropdown"],
    examples: ["What is your favorite color?", "Select your country"],
  },
  radio: {
    label: "Radio Buttons",
    description: "Radio button group for single selection",
    category: "Selection",
    useCases: ["Single choice questions", "Options with visual distinction"],
    configFields: ["options", "allow_other"],
  },
  dropdown: {
    label: "Dropdown",
    description: "Dropdown menu for single selection",
    category: "Selection",
    useCases: ["Space-efficient selection", "Many options"],
    configFields: ["options", "allow_other"],
  },
  yes_no: {
    label: "Yes/No",
    description: "Simple binary choice",
    category: "Selection",
    useCases: ["Boolean questions", "Agreement questions"],
    configFields: [],
  },
  true_false: {
    label: "True/False",
    description: "True or false selection",
    category: "Selection",
    useCases: ["Quiz questions", "Factual questions"],
    configFields: [],
  },
  toggle: {
    label: "Toggle Switch",
    description: "On/off toggle switch",
    category: "Selection",
    useCases: ["Settings", "Preferences", "Feature toggles"],
    configFields: ["default_value", "true_label", "false_label"],
  },
  multiple_choice: {
    label: "Multiple Choice (Legacy)",
    description: "Legacy alias for single select",
    category: "Selection",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  single_choice: {
    label: "Single Choice (Legacy)",
    description: "Legacy alias for single select",
    category: "Selection",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  
  // Multiple Selection
  multi_select: {
    label: "Multi Select",
    description: "Choose multiple options from a list",
    category: "Selection",
    useCases: ["Select all that apply", "Tag selection", "Multiple preferences"],
    configFields: ["options", "min_selections", "max_selections", "allow_other"],
    examples: ["Select all that apply", "Choose your interests"],
  },
  checkbox: {
    label: "Checkbox",
    description: "Checkbox group for multiple selection",
    category: "Selection",
    useCases: ["Multiple selections", "Select all that apply"],
    configFields: ["options", "min_selections", "max_selections"],
  },
  chips: {
    label: "Chips/Tags",
    description: "Chip-based selection for multiple choices",
    category: "Selection",
    useCases: ["Tag selection", "Skill selection", "Category tags"],
    configFields: ["options", "allow_custom", "max_custom_length"],
  },
  
  // Rating & Scale
  rating: {
    label: "Rating Scale",
    description: "Numeric rating scale (e.g., 1-5, 1-10)",
    category: "Rating",
    useCases: ["Satisfaction ratings", "Quality ratings", "Likelihood scales"],
    configFields: ["min", "max", "step", "labels", "show_labels"],
    examples: ["Rate your satisfaction (1-5)", "How likely are you to recommend?"],
  },
  likert: {
    label: "Likert Scale",
    description: "Agreement scale (Strongly Disagree to Strongly Agree)",
    category: "Rating",
    useCases: ["Agreement scales", "Opinion measurement", "Attitude surveys"],
    configFields: ["scale", "labels", "allow_neutral", "neutral_label"],
    examples: ["I am satisfied with the service", "The product meets my needs"],
  },
  likert_scale: {
    label: "Likert Scale (Legacy)",
    description: "Legacy alias for Likert",
    category: "Rating",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  nps: {
    label: "NPS Score",
    description: "Net Promoter Score (0-10 scale)",
    category: "Rating",
    useCases: ["Customer satisfaction", "Loyalty measurement"],
    configFields: ["min", "max", "labels", "follow_up_question"],
    examples: ["How likely are you to recommend us?"],
  },
  nps_score: {
    label: "NPS Score (Legacy)",
    description: "Legacy alias for NPS",
    category: "Rating",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  star_rating: {
    label: "Star Rating",
    description: "Visual star rating (typically 1-5 stars)",
    category: "Rating",
    useCases: ["Product reviews", "Service ratings", "Visual ratings"],
    configFields: ["max_stars", "allow_half_rating", "labels"],
  },
  slider: {
    label: "Slider",
    description: "Numeric slider for value selection",
    category: "Rating",
    useCases: ["Range selection", "Preference intensity", "Value estimation"],
    configFields: ["min", "max", "step", "labels", "show_value"],
  },
  
  // Date & Time
  date: {
    label: "Date",
    description: "Date picker for date selection",
    category: "Date & Time",
    useCases: ["Birth dates", "Event dates", "Deadlines"],
    configFields: ["min", "max", "format", "require_future", "require_past"],
  },
  time: {
    label: "Time",
    description: "Time picker for time selection",
    category: "Date & Time",
    useCases: ["Appointment times", "Schedule times"],
    configFields: ["min", "max", "format", "step", "use_24_hour"],
  },
  datetime: {
    label: "Date & Time",
    description: "Combined date and time picker",
    category: "Date & Time",
    useCases: ["Event scheduling", "Appointment booking"],
    configFields: ["min", "max", "format", "use_24_hour"],
  },
  date_picker: {
    label: "Date Picker (Legacy)",
    description: "Legacy alias for date",
    category: "Date & Time",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  time_picker: {
    label: "Time Picker (Legacy)",
    description: "Legacy alias for time",
    category: "Date & Time",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  date_time: {
    label: "Date & Time (Legacy)",
    description: "Legacy alias for datetime",
    category: "Date & Time",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  date_range: {
    label: "Date Range",
    description: "Select a range of dates",
    category: "Date & Time",
    useCases: ["Vacation dates", "Project timelines", "Event periods"],
    configFields: ["min", "max", "format"],
  },
  
  // File & Media
  file: {
    label: "File Upload",
    description: "Upload any type of file",
    category: "File & Media",
    useCases: ["Document uploads", "Resume uploads", "File submissions"],
    configFields: ["max_file_size", "allowed_types", "max_files"],
  },
  image: {
    label: "Image Upload",
    description: "Upload image files",
    category: "File & Media",
    useCases: ["Photo uploads", "Profile pictures", "Image submissions"],
    configFields: ["max_file_size", "allowed_formats", "max_files", "compress_images"],
  },
  file_upload: {
    label: "File Upload (Legacy)",
    description: "Legacy alias for file",
    category: "File & Media",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  image_upload: {
    label: "Image Upload (Legacy)",
    description: "Legacy alias for image",
    category: "File & Media",
    useCases: ["Backward compatibility"],
    configFields: [],
  },
  
  // Advanced Input
  email: {
    label: "Email",
    description: "Email address input with validation",
    category: "Advanced Input",
    useCases: ["Contact information", "Newsletter signups", "Account creation"],
    configFields: ["placeholder", "require_domain", "blocked_domains", "verify_email"],
  },
  phone: {
    label: "Phone Number",
    description: "Phone number input with format validation",
    category: "Advanced Input",
    useCases: ["Contact information", "SMS verification"],
    configFields: ["format", "country_code", "require_country", "validate_format"],
  },
  url: {
    label: "Website URL",
    description: "URL input with validation",
    category: "Advanced Input",
    useCases: ["Website links", "Social media profiles"],
    configFields: ["require_protocol", "allowed_protocols", "validate_url"],
  },
  number: {
    label: "Number",
    description: "Numeric input with validation",
    category: "Advanced Input",
    useCases: ["Quantities", "Measurements", "Scores"],
    configFields: ["min", "max", "step", "decimal_places"],
  },
  currency: {
    label: "Currency",
    description: "Currency amount input",
    category: "Advanced Input",
    useCases: ["Pricing", "Budget amounts", "Payment amounts"],
    configFields: ["min", "max", "currency", "show_symbol", "decimal_places"],
  },
  percentage: {
    label: "Percentage",
    description: "Percentage value input",
    category: "Advanced Input",
    useCases: ["Percentages", "Completion rates", "Ratios"],
    configFields: ["min", "max", "show_symbol"],
  },
  otp: {
    label: "OTP Code",
    description: "One-time password input",
    category: "Advanced Input",
    useCases: ["Two-factor authentication", "Verification codes"],
    configFields: ["length", "type", "expiry_minutes", "max_attempts"],
  },
  
  // Location & Address
  address: {
    label: "Address",
    description: "Full address input with validation",
    category: "Location",
    useCases: ["Shipping addresses", "Billing addresses", "Location data"],
    configFields: ["country", "format", "required_fields", "validate_address"],
  },
  geo_point: {
    label: "Geolocation",
    description: "GPS coordinates or location",
    category: "Location",
    useCases: ["Location tracking", "Map integration", "Check-ins"],
    configFields: ["accuracy", "require_location", "show_map"],
  },
  country: {
    label: "Country",
    description: "Country selection",
    category: "Location",
    useCases: ["Country selection", "Regional filtering"],
    configFields: ["options"],
  },
  postal_code: {
    label: "Postal Code",
    description: "Postal/ZIP code input",
    category: "Location",
    useCases: ["Address forms", "Location verification"],
    configFields: ["format", "validate_format"],
  },
  
  // Complex Types
  ranking: {
    label: "Ranking",
    description: "Rank items in order of preference",
    category: "Complex",
    useCases: ["Preference ranking", "Priority ordering", "Drag-and-drop ranking"],
    configFields: ["options"],
  },
  matrix: {
    label: "Matrix",
    description: "Grid of questions with rows and columns",
    category: "Complex",
    useCases: ["Multi-dimensional surveys", "Comparison matrices"],
    configFields: ["rows", "columns", "type", "randomize_rows"],
  },
  table: {
    label: "Table",
    description: "Dynamic table with multiple rows and columns",
    category: "Complex",
    useCases: ["Data entry tables", "Multi-row forms"],
    configFields: ["columns", "min_rows", "max_rows"],
  },
  repeater: {
    label: "Repeater",
    description: "Repeatable set of fields",
    category: "Complex",
    useCases: ["Multiple entries", "List building", "Dynamic forms"],
    configFields: ["fields", "min_items", "max_items"],
  },
  group: {
    label: "Group",
    description: "Group of related questions",
    category: "Complex",
    useCases: ["Question grouping", "Section organization"],
    configFields: ["title", "description", "fields", "collapsible"],
  },
  section: {
    label: "Section",
    description: "Section divider with optional questions",
    category: "Complex",
    useCases: ["Form sections", "Page breaks"],
    configFields: ["title", "description", "fields"],
  },
  
  // Specialized
  contact_info: {
    label: "Contact Info",
    description: "Combined contact information fields",
    category: "Specialized",
    useCases: ["Contact forms", "Lead capture"],
    configFields: [],
  },
  consent: {
    label: "Consent/Agreement",
    description: "Consent checkbox with terms",
    category: "Specialized",
    useCases: ["Privacy consent", "Terms acceptance", "GDPR compliance"],
    configFields: ["text", "required", "privacy_policy_url", "terms_url"],
  },
  hidden: {
    label: "Hidden Field",
    description: "Hidden field with computed or fixed value",
    category: "Specialized",
    useCases: ["Tracking fields", "Computed values", "Metadata"],
    configFields: ["value", "computed_value"],
  },
  payment: {
    label: "Payment",
    description: "Payment processing field",
    category: "Specialized",
    useCases: ["Payment forms", "Donations", "Purchases"],
    configFields: ["amount", "currency", "payment_methods", "require_receipt"],
  },
  signature: {
    label: "Signature",
    description: "Digital signature capture",
    category: "Specialized",
    useCases: ["Contract signing", "Agreements", "Legal documents"],
    configFields: ["width", "height", "format"],
  },
  voice: {
    label: "Voice",
    description: "Voice recording input",
    category: "Specialized",
    useCases: ["Voice feedback", "Audio responses", "Accessibility"],
    configFields: ["max_duration", "format", "quality"],
  },
}

export const QUESTION_CATEGORIES = [
  "Text Input",
  "Selection",
  "Rating",
  "Date & Time",
  "File & Media",
  "Advanced Input",
  "Location",
  "Complex",
  "Specialized",
]

