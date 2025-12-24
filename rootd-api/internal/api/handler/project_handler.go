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

type ProjectHandler struct {
	projectService *service.ProjectService
	authService    *service.AuthService
	logger         *logger.Logger
}

func NewProjectHandler(
	projectService *service.ProjectService,
	authService *service.AuthService,
	logger *logger.Logger,
) *ProjectHandler {
	return &ProjectHandler{
		projectService: projectService,
		authService:    authService,
		logger:         logger,
	}
}

func (h *ProjectHandler) RegisterRoutes(r chi.Router) {
	r.Group(func(r chi.Router) {
		r.Use(middleware.AuthMiddleware(h.authService))
		r.Get("/projects", h.ListProjects)
		r.Post("/projects", h.CreateProject)
		r.Get("/projects/{id}", h.GetProject)
		r.Patch("/projects/{id}", h.UpdateProject)
		r.Delete("/projects/{id}", h.DeleteProject)
	})
}

func (h *ProjectHandler) ListProjects(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	projects, err := h.projectService.ListProjects(r.Context(), authCtx.OrgID)
	if err != nil {
		h.logger.Error("Failed to list projects", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to list projects")
		return
	}

	h.respondJSON(w, http.StatusOK, projects)
}

func (h *ProjectHandler) CreateProject(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req struct {
		Name            string `json:"name"`
		GoalDescription string `json:"goal_description"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if req.Name == "" {
		h.respondError(w, http.StatusBadRequest, "Name is required")
		return
	}

	project, err := h.projectService.CreateProject(r.Context(), authCtx.OrgID, req.Name, req.GoalDescription)
	if err != nil {
		h.logger.Error("Failed to create project", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to create project")
		return
	}

	h.respondJSON(w, http.StatusCreated, project)
}

func (h *ProjectHandler) GetProject(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid project ID")
		return
	}

	project, err := h.projectService.GetProject(r.Context(), id, authCtx.OrgID)
	if err != nil {
		h.logger.Error("Failed to get project", "error", err)
		h.respondError(w, http.StatusNotFound, "Project not found")
		return
	}

	h.respondJSON(w, http.StatusOK, project)
}

func (h *ProjectHandler) UpdateProject(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid project ID")
		return
	}

	var req struct {
		Name            *string               `json:"name"`
		GoalDescription *string               `json:"goal_description"`
		Status          *domain.ProjectStatus `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	// Get existing project
	project, err := h.projectService.GetProject(r.Context(), id, authCtx.OrgID)
	if err != nil {
		h.respondError(w, http.StatusNotFound, "Project not found")
		return
	}

	// Update fields if provided
	if req.Name != nil {
		project.Name = *req.Name
	}
	if req.GoalDescription != nil {
		project.GoalDescription = *req.GoalDescription
	}
	if req.Status != nil {
		project.Status = *req.Status
	}

	if err := h.projectService.UpdateProject(r.Context(), project, authCtx.OrgID); err != nil {
		h.logger.Error("Failed to update project", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to update project")
		return
	}

	h.respondJSON(w, http.StatusOK, project)
}

func (h *ProjectHandler) DeleteProject(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid project ID")
		return
	}

	if err := h.projectService.DeleteProject(r.Context(), id, authCtx.OrgID); err != nil {
		h.logger.Error("Failed to delete project", "error", err)
		h.respondError(w, http.StatusNotFound, "Project not found")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *ProjectHandler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  data,
		"error": nil,
	})
}

func (h *ProjectHandler) respondError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  nil,
		"error": map[string]string{"message": message},
	})
}
