-- Rollback migration: remove new question fields

ALTER TABLE questions
    DROP COLUMN IF EXISTS title,
    DROP COLUMN IF EXISTS description,
    DROP COLUMN IF EXISTS required,
    DROP COLUMN IF EXISTS "order",
    DROP COLUMN IF EXISTS config,
    DROP COLUMN IF EXISTS validation,
    DROP COLUMN IF EXISTS logic,
    DROP COLUMN IF EXISTS placeholder,
    DROP COLUMN IF EXISTS default_value,
    DROP COLUMN IF EXISTS help_text,
    DROP COLUMN IF EXISTS disabled,
    DROP COLUMN IF EXISTS hidden,
    DROP COLUMN IF EXISTS read_only;

DROP INDEX IF EXISTS idx_questions_order;

