export type ExperienceType = "SURVEY" | "FORM" | "INTERVIEW" | "POLL"
export type ExperienceStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED" | "CLOSED"

export interface Experience {
  id: string
  project_id: string
  type: ExperienceType
  title?: string
  description?: string
  status?: ExperienceStatus
  schema_version: number
  is_conversational: boolean
  short_code?: string | null
  settings?: ExperienceSettings
  ui_config?: Record<string, any>
  published_at?: string
  archived_at?: string
  closed_at?: string
  created_at: string
  updated_at: string
}

export interface ExperienceSettings {
  allow_multiple_submissions?: boolean
  require_authentication?: boolean
  collect_email?: boolean
  collect_respondent_info?: boolean
  show_progress_bar?: boolean
  show_question_numbers?: boolean
  allow_back_navigation?: boolean
  randomize_question_order?: boolean
  custom_css?: string
  theme_id?: string
  redirect_url?: string
  completion_message?: string
  show_completion_page?: boolean
  notification_email?: string
  notification_webhook?: string
  notify_on_submission?: boolean
  notify_on_completion?: boolean
  access_policy?: ExperienceAccessPolicy
  require_consent?: boolean
  privacy_policy_url?: string
  terms_of_service_url?: string
  embed_settings?: ExperienceEmbedSettings
  start_date?: string
  end_date?: string
  timezone?: string
  max_responses?: number
  max_responses_per_respondent?: number
  enable_analytics?: boolean
  tracking_code?: string
  metadata?: Record<string, any>
}

export interface ExperienceAccessPolicy {
  policy_type: "public" | "token_gated" | "wallet_gated" | "invite_only"
  token_requirements?: TokenRequirements
  wallet_requirements?: WalletRequirements
  invite_only_settings?: InviteOnlySettings
}

export interface TokenRequirements {
  chain: string
  token_addresses: string[]
  minimum_balance: number
  token_type?: string
}

export interface WalletRequirements {
  required_wallet_types: string[]
  require_verification?: boolean
}

export interface InviteOnlySettings {
  require_invite_code: boolean
  invite_codes?: string[]
  max_uses_per_code?: number
}

export interface ExperienceEmbedSettings {
  allow_embedding: boolean
  allowed_domains?: string[]
  height?: number
  width?: number
  show_branding?: boolean
  custom_css?: string
  auto_resize?: boolean
}

export interface CreateExperienceRequest {
  type: ExperienceType
  title?: string
  description?: string
  is_conversational?: boolean
  settings?: ExperienceSettings
  ui_config?: Record<string, any>
}

export interface UpdateExperienceRequest {
  title?: string
  description?: string
  status?: ExperienceStatus
  is_conversational?: boolean
  settings?: ExperienceSettings
  ui_config?: Record<string, any>
}

