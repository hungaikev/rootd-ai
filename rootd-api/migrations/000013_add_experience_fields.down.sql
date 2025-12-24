-- Rollback migration: Remove new fields from experiences table

DROP INDEX IF EXISTS idx_experiences_title;
DROP INDEX IF EXISTS idx_experiences_published_at;
DROP INDEX IF EXISTS idx_experiences_status;

ALTER TABLE experiences
    DROP CONSTRAINT IF EXISTS check_experience_status,
    DROP COLUMN IF EXISTS closed_at,
    DROP COLUMN IF EXISTS archived_at,
    DROP COLUMN IF EXISTS published_at,
    DROP COLUMN IF EXISTS settings,
    DROP COLUMN IF EXISTS status,
    DROP COLUMN IF EXISTS description,
    DROP COLUMN IF EXISTS title;

