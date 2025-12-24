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

type AIHandler struct {
	jobService  *service.JobService
	authService *service.AuthService
	logger      *logger.Logger
}

func NewAIHandler(
	jobService *service.JobService,
	authService *service.AuthService,
	logger *logger.Logger,
) *AIHandler {
	return &AIHandler{
		jobService:  jobService,
		authService: authService,
		logger:      logger,
	}
}

func (h *AIHandler) RegisterRoutes(r chi.Router) {
	r.Group(func(r chi.Router) {
		r.Use(middleware.AuthMiddleware(h.authService))
		r.Post("/ai/create-project", h.CreateProject)
		r.Get("/ai/jobs/{jobId}", h.GetJobStatus)
	})
}

func (h *AIHandler) CreateProject(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req domain.AICreateProjectRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if req.Goal == "" {
		h.respondError(w, http.StatusBadRequest, "Goal is required")
		return
	}

	// Create job input
	input := map[string]interface{}{
		"goal":       req.Goal,
		"source_url": req.SourceURL,
	}

	// Create job
	job, err := h.jobService.CreateJob(
		r.Context(),
		domain.JobTypeCreateProject,
		authCtx.OrgID,
		authCtx.UserID,
		input,
	)
	if err != nil {
		h.logger.Error("Failed to create job", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to create job")
		return
	}

	response := domain.AICreateProjectResponse{
		JobID: job.ID.String(),
	}

	h.respondJSON(w, http.StatusAccepted, response)
}

func (h *AIHandler) GetJobStatus(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	jobIDStr := chi.URLParam(r, "jobId")
	jobID, err := uuid.Parse(jobIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid job ID")
		return
	}

	job, err := h.jobService.GetJob(r.Context(), jobID)
	if err != nil {
		h.logger.Error("Failed to get job", "error", err)
		h.respondError(w, http.StatusNotFound, "Job not found")
		return
	}

	// Verify job belongs to user's org
	if job.OrgID != authCtx.OrgID {
		h.respondError(w, http.StatusForbidden, "Access denied")
		return
	}

	response := domain.AIJobStatusResponse{
		Job: job,
	}

	h.respondJSON(w, http.StatusOK, response)
}

func (h *AIHandler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  data,
		"error": nil,
	})
}

func (h *AIHandler) respondError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  nil,
		"error": map[string]string{"message": message},
	})
}
