package domain

type AICreateProjectRequest struct {
	Goal      string `json:"goal"`
	SourceURL string `json:"source_url,omitempty"`
}

type AICreateProjectResponse struct {
	JobID string `json:"job_id"`
}

type AIJobStatusResponse struct {
	Job *AIJob `json:"job"`
}

type AIGeneratedProject struct {
	Name            string                 `json:"name"`
	GoalDescription string                 `json:"goal_description"`
	Experience      AIGeneratedExperience `json:"experience"`
}

type AIGeneratedExperience struct {
	Type             ExperienceType         `json:"type"`
	IsConversational bool                   `json:"is_conversational"`
	Questions        []AIGeneratedQuestion  `json:"questions"`
}

type AIGeneratedQuestion struct {
	Type        QuestionType `json:"type"`
	TextPrompt  string       `json:"text_prompt"`
	Options     []string     `json:"options,omitempty"`
	DisplayOrder int         `json:"display_order"`
}

