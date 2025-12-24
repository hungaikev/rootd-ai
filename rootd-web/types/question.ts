// Question Types - matches backend QuestionType constants
export type QuestionType =
  // Text Types
  | "short_text"
  | "long_text"
  | "text" // Legacy alias for short_text
  // Single Selection
  | "single_select"
  | "radio"
  | "dropdown"
  | "yes_no"
  | "true_false"
  | "toggle"
  // Legacy aliases
  | "multiple_choice" // Alias for single_select
  | "single_choice" // Alias for single_select
  // Multiple Selection
  | "multi_select"
  | "checkbox"
  | "chips"
  // Rating & Scale
  | "rating"
  | "likert"
  | "likert_scale" // Legacy alias
  | "nps"
  | "nps_score" // Legacy alias
  | "star_rating"
  | "slider"
  // Date & Time
  | "date"
  | "time"
  | "datetime"
  // Legacy aliases
  | "date_picker" // Alias for date
  | "time_picker" // Alias for time
  | "date_time" // Alias for datetime
  | "date_range"
  // File & Media
  | "file"
  | "image"
  // Legacy aliases
  | "file_upload" // Alias for file
  | "image_upload" // Alias for image
  // Advanced Input
  | "email"
  | "phone"
  | "url"
  | "number"
  | "currency"
  | "percentage"
  | "otp"
  // Location & Address
  | "address"
  | "geo_point"
  | "country"
  | "postal_code"
  // Complex Types
  | "ranking"
  | "matrix"
  | "table"
  | "repeater"
  | "group"
  | "section"
  // Specialized
  | "contact_info"
  | "consent"
  | "hidden"
  | "payment"
  | "signature"
  | "voice"

// Option represents an option for select-type questions
export interface Option {
  key: string
  label: string
  description?: string
  order: number
  disabled?: boolean
  icon?: string
  color?: string
  metadata?: Record<string, any>
  conditional_logic?: Record<string, any>
  translations?: Record<string, string>
}

// QuestionLogic represents conditional logic for questions
export interface QuestionLogic {
  show_if?: Record<string, any>
  hide_if?: Record<string, any>
  computed_value?: string
}

// ValidationRules represents validation configuration
export interface ValidationRules {
  required?: boolean
  min_length?: number
  max_length?: number
  min?: number
  max?: number
  pattern?: string
  custom_rules?: CustomRule[]
  async_validation?: AsyncValidation
}

export interface CustomRule {
  name: string
  message: string
  validator: string // JavaScript function as string or reference
  params?: Record<string, any>
}

export interface AsyncValidation {
  endpoint?: string
  method?: string
  debounce_ms?: number
}

// Accessibility configuration
export interface Accessibility {
  aria_label?: string
  aria_described_by?: string
  aria_required?: boolean
  aria_disabled?: boolean
  aria_setsize?: number
  aria_posinset?: number
  aria_current?: string
  screen_reader_text?: string
  instructions?: string
  tab_index?: number
  keyboard_shortcut?: string
  auto_focus?: boolean
  focus_order?: number
  high_contrast_mode?: boolean
  language?: string
  direction?: "ltr" | "rtl"
}

// Analytics configuration
export interface QuestionAnalyticsConfig {
  track_interactions?: boolean
  track_time_spent?: boolean
  track_abandonment?: boolean
  track_errors?: boolean
  custom_events?: CustomEvent[]
  conversion_goals?: ConversionGoal[]
  heatmap_tracking?: boolean
  session_recording?: boolean
  ab_testing?: ABTest
}

export interface CustomEvent {
  name: string
  trigger: string
  properties?: Record<string, any>
  conditions?: Record<string, any>
}

export interface ConversionGoal {
  name: string
  type: string
  value?: number
  conditions?: Record<string, any>
  weight: number
}

export interface ABTest {
  test_id: string
  variants: ABVariant[]
  traffic_split: Record<string, number>
  start_date?: string
  end_date?: string
  goals: string[]
}

export interface ABVariant {
  name: string
  config: Record<string, any>
  weight: number
  is_control: boolean
}

// Security configuration
export interface SecurityRules {
  sanitize_input?: boolean
  prevent_xss?: boolean
  prevent_sql_injection?: boolean
  encrypt_sensitive?: boolean
  require_auth?: boolean
  rate_limit?: RateLimit
  ip_whitelist?: string[]
  ip_blacklist?: string[]
  geo_restrictions?: string[]
  device_restrictions?: string[]
  content_security_policy?: string
}

export interface RateLimit {
  max_per_minute?: number
  max_per_hour?: number
  max_per_day?: number
  max_per_ip?: number
  max_per_user?: number
}

// Styling configuration
export interface QuestionStyling {
  width?: string
  height?: string
  margin?: string
  padding?: string
  alignment?: "left" | "center" | "right"
  background_color?: string
  text_color?: string
  border_color?: string
  focus_color?: string
  error_color?: string
  font_family?: string
  font_size?: string
  font_weight?: string
  line_height?: string
  border_width?: string
  border_radius?: string
  box_shadow?: string
  opacity?: number
  mobile_styles?: Record<string, string>
  tablet_styles?: Record<string, string>
  desktop_styles?: Record<string, string>
  custom_css?: string
  custom_css_class?: string
  animation_type?: string
  animation_duration?: string
  animation_delay?: string
  theme_variant?: string
  dark_mode_styles?: Record<string, string>
}

// Type-specific config interfaces (matching backend)
export interface ShortTextConfig {
  min_length?: number
  max_length?: number
  placeholder?: string
  pattern?: string
  multiline?: boolean
  autocomplete?: string
  input_mode?: string
  spellcheck?: boolean
  case_sensitive?: boolean
  trim_whitespace?: boolean
}

export interface LongTextConfig {
  min_length?: number
  max_length?: number
  placeholder?: string
  rows?: number
  spellcheck?: boolean
  trim_whitespace?: boolean
}

export interface EmailConfig {
  placeholder?: string
  require_domain?: string
  blocked_domains?: string[]
  verify_email?: boolean
  autocomplete?: string
}

export interface PhoneConfig {
  placeholder?: string
  format?: string
  country_code?: string
  require_country?: boolean
  validate_format?: boolean
}

export interface NumberConfig {
  min?: number
  max?: number
  step?: number
  decimal_places?: number
  placeholder?: string
  prefix?: string
  suffix?: string
  thousands_separator?: string
}

export interface RatingConfig {
  min: number
  max: number
  step?: number
  icon?: string
  labels?: string[]
  show_labels?: boolean
  allow_half_rating?: boolean
}

export interface NPSConfig {
  min: number
  max: number
  labels?: string[]
  show_labels?: boolean
  follow_up_question?: string
}

export interface LikertConfig {
  scale: number
  labels?: string[]
  show_labels?: boolean
  allow_neutral?: boolean
  neutral_label?: string
}

export interface SingleSelectConfig {
  options: Option[]
  allow_other?: boolean
  other_label?: string
  randomize_order?: boolean
  show_as_dropdown?: boolean
  required?: boolean
}

export interface MultiSelectConfig {
  options: Option[]
  min_selections?: number
  max_selections?: number
  allow_other?: boolean
  other_label?: string
  randomize_order?: boolean
  show_as_dropdown?: boolean
}

export interface FileConfig {
  max_file_size?: number
  allowed_types?: string[]
  max_files?: number
  require_preview?: boolean
  compress_images?: boolean
  generate_thumbnail?: boolean
}

export interface DateConfig {
  min?: string
  max?: string
  format?: string
  placeholder?: string
  require_future?: boolean
  require_past?: boolean
  disable_weekends?: boolean
}

// Union type for all config types
export type QuestionConfig =
  | ShortTextConfig
  | LongTextConfig
  | EmailConfig
  | PhoneConfig
  | NumberConfig
  | RatingConfig
  | NPSConfig
  | LikertConfig
  | SingleSelectConfig
  | MultiSelectConfig
  | FileConfig
  | DateConfig
  | Record<string, any> // Fallback for other types

// Main Question interface
export interface Question {
  id: string
  experience_id: string
  type: QuestionType
  title: string // Primary question text (preferred over text_prompt)
  text_prompt?: string // Legacy field, maps to title
  description?: string
  required: boolean
  order: number // Display order (preferred over display_order)
  display_order?: number // Legacy field, maps to order
  
  // Options - can be Option[] (new) or any[] (legacy)
  options?: Option[] | any[]
  
  // Configuration
  config?: QuestionConfig
  logic?: QuestionLogic
  translations?: Record<string, string>
  validation?: ValidationRules
  accessibility?: Accessibility
  analytics?: QuestionAnalyticsConfig
  security?: SecurityRules
  styling?: QuestionStyling
  help_text?: string
  error_messages?: Record<string, string>
  default_value?: any
  placeholder?: string
  disabled?: boolean
  hidden?: boolean
  read_only?: boolean
  
  // Legacy fields
  ai_config?: Record<string, any>
  
  // Metadata
  created_at: string
  updated_at: string
}

// Request interfaces
export interface CreateQuestionRequest {
  type: QuestionType
  title?: string
  text_prompt?: string // Legacy support
  description?: string
  required?: boolean
  order?: number
  display_order?: number // Legacy support
  options?: Option[] | any[]
  config?: QuestionConfig
  validation?: ValidationRules
  logic?: QuestionLogic
  placeholder?: string
  default_value?: any
  help_text?: string
  disabled?: boolean
  hidden?: boolean
  read_only?: boolean
  accessibility?: Accessibility
  analytics?: QuestionAnalyticsConfig
  security?: SecurityRules
  styling?: QuestionStyling
  error_messages?: Record<string, string>
  translations?: Record<string, string>
}

export interface UpdateQuestionRequest extends Partial<CreateQuestionRequest> {
  id: string
}

// Response models (for type-specific responses)
export interface TextResponse {
  value: string
  length: number
  word_count?: number
  language?: string
  sentiment?: "positive" | "negative" | "neutral"
}

export interface NumberResponse {
  value: number
  formatted?: string
  currency?: string
  unit?: string
}

export interface DateResponse {
  value: string
  formatted: string
  timezone?: string
  unix: number
}

export interface SelectResponse {
  values: string[]
  selected_keys: string[]
  other_value?: string
  count: number
}

export interface RatingResponse {
  value: number
  max_value: number
  label?: string
  percentage: number
}

export interface FileInfo {
  id: string
  name: string
  size: number
  type: string
  url: string
  thumbnail_url?: string
  checksum: string
  uploaded_at: string
}

export interface FileResponse {
  files: FileInfo[]
  total_size: number
  count: number
}

export interface AddressResponse {
  street: string
  city: string
  state: string
  postal_code: string
  country: string
  latitude?: number
  longitude?: number
  formatted: string
  validated: boolean
}

export interface GeoPointResponse {
  latitude: number
  longitude: number
  accuracy: number
  altitude?: number
  heading?: number
  speed?: number
  timestamp: string
}

export interface MatrixResponse {
  responses: Record<string, Record<string, any>>
  row_count: number
  column_count: number
}

export interface TableResponse {
  rows: Record<string, any>[]
  row_count: number
  column_count: number
}

export interface RepeaterResponse {
  items: Record<string, any>[]
  item_count: number
  min_items: number
  max_items: number
}

export interface SignatureResponse {
  data_url: string
  format: string
  width: number
  height: number
  timestamp: string
}

export interface ConsentResponse {
  consented: boolean
  timestamp: string
  ip_address: string
  user_agent: string
  granular_consent?: Record<string, boolean>
}

export interface OTPResponse {
  code: string
  verified: boolean
  attempts: number
  expires_at: string
  verified_at?: string
}

export interface PaymentResponse {
  amount: number
  currency: string
  method: string
  transaction_id: string
  status: string
  processed_at: string
  receipt_url?: string
  tax_amount?: number
  discount_amount?: number
}

export interface ToggleResponse {
  value: boolean
  changed_at: string
}

export interface HiddenResponse {
  value: any
  computed: boolean
  source?: string
}

// Helper type guard functions
export function isOptionArray(options: Option[] | any[]): options is Option[] {
  return Array.isArray(options) && options.length > 0 && typeof options[0] === "object" && "key" in options[0]
}

export function isLegacyOptions(options: Option[] | any[]): options is any[] {
  return !isOptionArray(options)
}

// Helper to normalize question (ensure title/order are set from legacy fields)
export function normalizeQuestion(question: Question): Question {
  // Ensure title is set
  if (!question.title && question.text_prompt) {
    question.title = question.text_prompt
  }
  if (!question.text_prompt && question.title) {
    question.text_prompt = question.title
  }
  
  // Ensure order is set
  if (!question.order && question.display_order) {
    question.order = question.display_order
  }
  if (!question.display_order && question.order) {
    question.display_order = question.order
  }
  
  return question
}
