package handler

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/api/middleware"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/service"
	"github.com/hungaikev/rootd-ai/rootd-api/pkg/logger"
)

type InsightsHandler struct {
	analyticsService *service.AnalyticsService
	authService      *service.AuthService
	logger           *logger.Logger
}

func NewInsightsHandler(
	analyticsService *service.AnalyticsService,
	authService *service.AuthService,
	logger *logger.Logger,
) *InsightsHandler {
	return &InsightsHandler{
		analyticsService: analyticsService,
		authService:      authService,
		logger:           logger,
	}
}

func (h *InsightsHandler) RegisterRoutes(r chi.Router) {
	r.Group(func(r chi.Router) {
		r.Use(middleware.AuthMiddleware(h.authService))
		r.Get("/projects/{id}/insights", h.GetProjectInsights)
		r.Get("/experiences/{id}/insights", h.GetExperienceInsights)
		r.Get("/questions/{id}/insights", h.GetQuestionInsights)
	})
}

func (h *InsightsHandler) GetProjectInsights(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	projectID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid project ID")
		return
	}

	insights, err := h.analyticsService.GetProjectInsights(r.Context(), projectID, authCtx.OrgID)
	if err != nil {
		h.logger.Error("Failed to get project insights", "error", err)
		h.respondError(w, http.StatusNotFound, err.Error())
		return
	}

	h.respondJSON(w, http.StatusOK, insights)
}

func (h *InsightsHandler) GetExperienceInsights(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	experienceID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid experience ID")
		return
	}

	insights, err := h.analyticsService.GetExperienceInsights(r.Context(), experienceID, authCtx.OrgID)
	if err != nil {
		h.logger.Error("Failed to get experience insights", "error", err)
		h.respondError(w, http.StatusNotFound, err.Error())
		return
	}

	h.respondJSON(w, http.StatusOK, insights)
}

func (h *InsightsHandler) GetQuestionInsights(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	questionID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid question ID")
		return
	}

	insights, err := h.analyticsService.GetQuestionInsights(r.Context(), questionID, authCtx.OrgID)
	if err != nil {
		h.logger.Error("Failed to get question insights", "error", err)
		h.respondError(w, http.StatusNotFound, err.Error())
		return
	}

	h.respondJSON(w, http.StatusOK, insights)
}

func (h *InsightsHandler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  data,
		"error": nil,
	})
}

func (h *InsightsHandler) respondError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  nil,
		"error": map[string]string{"message": message},
	})
}

