-- Experiences table (Surveys/Forms/Interviews/Polls)
CREATE TABLE experiences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'SURVEY', 'FORM', 'INTERVIEW', 'POLL'
    schema_version INTEGER DEFAULT 1,
    is_conversational BOOLEAN DEFAULT FALSE,
    short_code VARCHAR(50) UNIQUE,
    ui_config JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_experiences_project_id ON experiences(project_id);
CREATE INDEX idx_experiences_type ON experiences(type);
CREATE INDEX idx_experiences_short_code ON experiences(short_code);

