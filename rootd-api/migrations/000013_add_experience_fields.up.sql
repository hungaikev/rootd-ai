-- Add new fields to experiences table for enhanced experience model
-- All new fields are nullable/optional to maintain backward compatibility

ALTER TABLE experiences
    ADD COLUMN IF NOT EXISTS title TEXT DEFAULT '',
    ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
    ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'DRAFT',
    ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS published_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS closed_at TIMESTAMP WITH TIME ZONE;

-- Update existing rows to have DRAFT status
UPDATE experiences SET status = 'DRAFT' WHERE status IS NULL;

-- Add constraint for status values
ALTER TABLE experiences
    ADD CONSTRAINT check_experience_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED', 'CLOSED'));

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_experiences_status ON experiences(status);
CREATE INDEX IF NOT EXISTS idx_experiences_published_at ON experiences(published_at);
CREATE INDEX IF NOT EXISTS idx_experiences_title ON experiences(title);

-- Add comments for documentation
COMMENT ON COLUMN experiences.title IS 'Experience title/name';
COMMENT ON COLUMN experiences.description IS 'Experience description';
COMMENT ON COLUMN experiences.status IS 'Experience status: DRAFT, PUBLISHED, ARCHIVED, CLOSED';
COMMENT ON COLUMN experiences.settings IS 'Experience settings including access policy, embed settings, etc. (JSONB)';
COMMENT ON COLUMN experiences.published_at IS 'Timestamp when experience was published';
COMMENT ON COLUMN experiences.archived_at IS 'Timestamp when experience was archived';
COMMENT ON COLUMN experiences.closed_at IS 'Timestamp when experience was closed';

