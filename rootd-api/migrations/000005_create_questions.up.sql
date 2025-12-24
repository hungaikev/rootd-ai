-- Questions table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experience_id UUID NOT NULL REFERENCES experiences(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'multiple_choice', 'text', 'rating', 'voice'
    text_prompt TEXT NOT NULL,
    options JSONB DEFAULT '[]'::jsonb,
    ai_config JSONB DEFAULT '{}'::jsonb,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_questions_experience_id ON questions(experience_id);
CREATE INDEX idx_questions_display_order ON questions(experience_id, display_order);

