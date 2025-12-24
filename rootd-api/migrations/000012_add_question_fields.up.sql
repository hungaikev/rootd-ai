-- Add new fields to questions table for enhanced question model
-- All new fields are nullable/optional to maintain backward compatibility

ALTER TABLE questions
    ADD COLUMN IF NOT EXISTS title TEXT,
    ADD COLUMN IF NOT EXISTS description TEXT,
    ADD COLUMN IF NOT EXISTS required BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS "order" INTEGER,
    ADD COLUMN IF NOT EXISTS config JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS validation JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS logic JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS placeholder TEXT,
    ADD COLUMN IF NOT EXISTS default_value JSONB,
    ADD COLUMN IF NOT EXISTS help_text TEXT,
    ADD COLUMN IF NOT EXISTS disabled BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS read_only BOOLEAN DEFAULT false;

-- Migrate existing data: map text_prompt to title, display_order to order
UPDATE questions
SET title = text_prompt,
    "order" = display_order
WHERE title IS NULL OR "order" IS NULL;

-- Create index on order for better query performance
CREATE INDEX IF NOT EXISTS idx_questions_order ON questions(experience_id, "order");

-- Add comment for documentation
COMMENT ON COLUMN questions.title IS 'Primary question text (preferred over text_prompt)';
COMMENT ON COLUMN questions.description IS 'Optional description or help text';
COMMENT ON COLUMN questions.config IS 'Type-specific configuration (JSONB)';
COMMENT ON COLUMN questions.validation IS 'Validation rules (JSONB)';
COMMENT ON COLUMN questions.logic IS 'Conditional logic rules (JSONB)';

