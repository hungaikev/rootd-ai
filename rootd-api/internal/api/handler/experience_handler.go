package handler

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/api/middleware"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/service"
	"github.com/hungaikev/rootd-ai/rootd-api/pkg/logger"
)

type ExperienceHandler struct {
	experienceService *service.ExperienceService
	projectService    *service.ProjectService
	questionService   *service.QuestionService
	authService       *service.AuthService
	logger            *logger.Logger
}

func NewExperienceHandler(
	experienceService *service.ExperienceService,
	projectService *service.ProjectService,
	questionService *service.QuestionService,
	authService *service.AuthService,
	logger *logger.Logger,
) *ExperienceHandler {
	return &ExperienceHandler{
		experienceService: experienceService,
		projectService:    projectService,
		questionService:   questionService,
		authService:       authService,
		logger:            logger,
	}
}

func (h *ExperienceHandler) RegisterRoutes(r chi.Router) {
	r.Group(func(r chi.Router) {
		r.Use(middleware.AuthMiddleware(h.authService))
		r.Get("/projects/{projectId}/experiences", h.ListExperiences)
		r.Post("/projects/{projectId}/experiences", h.CreateExperience)
		r.Get("/experiences/{id}", h.GetExperience)
		r.Patch("/experiences/{id}", h.UpdateExperience)
		r.Delete("/experiences/{id}", h.DeleteExperience)
	})

	// Public route for short code access
	r.Get("/public/experiences/{shortCode}", h.GetExperienceByShortCode)
}

func (h *ExperienceHandler) GetExperience(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid experience ID")
		return
	}

	experience, err := h.experienceService.GetExperience(r.Context(), id)
	if err != nil {
		h.logger.Error("Failed to get experience", "error", err)
		h.respondError(w, http.StatusNotFound, "Experience not found")
		return
	}

	h.respondJSON(w, http.StatusOK, experience)
}

func (h *ExperienceHandler) ListExperiences(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	projectIDStr := chi.URLParam(r, "projectId")
	projectID, err := uuid.Parse(projectIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid project ID")
		return
	}

	// Verify project belongs to org
	_, err = h.projectService.GetProject(r.Context(), projectID, authCtx.OrgID)
	if err != nil {
		h.respondError(w, http.StatusNotFound, "Project not found")
		return
	}

	experiences, err := h.experienceService.ListExperiences(r.Context(), projectID)
	if err != nil {
		h.logger.Error("Failed to list experiences", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to list experiences")
		return
	}

	h.respondJSON(w, http.StatusOK, experiences)
}

func (h *ExperienceHandler) CreateExperience(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	projectIDStr := chi.URLParam(r, "projectId")
	projectID, err := uuid.Parse(projectIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid project ID")
		return
	}

	var req struct {
		Type             domain.ExperienceType `json:"type"`
		IsConversational bool                  `json:"is_conversational"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	// Validate experience type
	if !req.Type.IsValid() {
		h.respondError(w, http.StatusBadRequest, "Invalid experience type")
		return
	}

	experience, err := h.experienceService.CreateExperience(
		r.Context(),
		projectID,
		authCtx.OrgID,
		req.Type,
		req.IsConversational,
	)
	if err != nil {
		h.logger.Error("Failed to create experience", "error", err, "type", req.Type)
		h.respondError(w, http.StatusInternalServerError, err.Error())
		return
	}

	h.respondJSON(w, http.StatusCreated, experience)
}

func (h *ExperienceHandler) GetExperienceByShortCode(w http.ResponseWriter, r *http.Request) {
	shortCode := chi.URLParam(r, "shortCode")
	if shortCode == "" {
		h.respondError(w, http.StatusBadRequest, "Short code is required")
		return
	}

	experience, err := h.experienceService.GetExperienceByShortCode(r.Context(), shortCode)
	if err != nil {
		h.logger.Error("Failed to get experience by short code", "error", err)
		h.respondError(w, http.StatusNotFound, "Experience not found")
		return
	}

	// Get questions for this experience (public access)
	questions, err := h.questionService.ListQuestions(r.Context(), experience.ID)
	if err != nil {
		h.logger.Error("Failed to get questions", "error", err)
		// Continue without questions - they can be fetched separately
	}

	// Return experience with questions
	response := map[string]interface{}{
		"experience": experience,
		"questions":  questions,
	}

	h.respondJSON(w, http.StatusOK, response)
}

func (h *ExperienceHandler) UpdateExperience(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid experience ID")
		return
	}

	var req struct {
		Type             *domain.ExperienceType `json:"type"`
		IsConversational *bool                  `json:"is_conversational"`
		UIConfig         map[string]interface{} `json:"ui_config"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	experience, err := h.experienceService.GetExperience(r.Context(), id)
	if err != nil {
		h.respondError(w, http.StatusNotFound, "Experience not found")
		return
	}

	if req.Type != nil {
		experience.Type = *req.Type
	}
	if req.IsConversational != nil {
		experience.IsConversational = *req.IsConversational
	}
	if req.UIConfig != nil {
		experience.UIConfig = req.UIConfig
	}

	if err := h.experienceService.UpdateExperience(r.Context(), experience); err != nil {
		h.logger.Error("Failed to update experience", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to update experience")
		return
	}

	h.respondJSON(w, http.StatusOK, experience)
}

func (h *ExperienceHandler) DeleteExperience(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid experience ID")
		return
	}

	if err := h.experienceService.DeleteExperience(r.Context(), id); err != nil {
		h.logger.Error("Failed to delete experience", "error", err)
		h.respondError(w, http.StatusNotFound, "Experience not found")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *ExperienceHandler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  data,
		"error": nil,
	})
}

func (h *ExperienceHandler) respondError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  nil,
		"error": map[string]string{"message": message},
	})
}
