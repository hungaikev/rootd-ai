-- Add CHECK constraint for question types (optional, for data integrity)
-- Note: PostgreSQL doesn't enforce enum-like constraints easily, but we can add validation
-- The application layer will validate question types using the domain model

-- Update any existing questions to use valid types if needed
UPDATE questions SET type = 'multiple_choice' WHERE type NOT IN (
  'multiple_choice', 'text', 'rating', 'voice',
  'single_choice', 'dropdown', 'yes_no', 'true_false',
  'checkbox', 'multi_select',
  'likert_scale', 'nps_score', 'star_rating', 'slider',
  'date_picker', 'time_picker', 'date_time', 'date_range',
  'file_upload', 'image_upload',
  'email', 'phone', 'url', 'number',
  'currency', 'percentage',
  'address', 'country', 'postal_code',
  'ranking', 'contact_info', 'consent'
);

