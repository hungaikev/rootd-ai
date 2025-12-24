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

type OrganizationHandler struct {
	orgService  *service.OrganizationService
	authService *service.AuthService
	logger      *logger.Logger
}

func NewOrganizationHandler(
	orgService *service.OrganizationService,
	authService *service.AuthService,
	logger *logger.Logger,
) *OrganizationHandler {
	return &OrganizationHandler{
		orgService:  orgService,
		authService: authService,
		logger:      logger,
	}
}

func (h *OrganizationHandler) RegisterRoutes(r chi.Router) {
	r.Group(func(r chi.Router) {
		r.Use(middleware.AuthMiddleware(h.authService))
		r.Get("/orgs/me", h.GetCurrentOrg)
		r.Get("/orgs", h.GetUserOrganizations)
		r.Post("/orgs/switch", h.SwitchOrganization)
	})
}

func (h *OrganizationHandler) GetCurrentOrg(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	org, err := h.orgService.GetCurrentOrg(r.Context(), authCtx)
	if err != nil {
		h.logger.Error("Failed to get current org", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to get organization")
		return
	}

	h.respondJSON(w, http.StatusOK, org)
}

func (h *OrganizationHandler) GetUserOrganizations(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	orgs, err := h.orgService.GetUserOrganizations(r.Context(), authCtx.UserID)
	if err != nil {
		h.logger.Error("Failed to get user organizations", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to get organizations")
		return
	}

	h.respondJSON(w, http.StatusOK, orgs)
}

func (h *OrganizationHandler) SwitchOrganization(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var req struct {
		OrgID string `json:"org_id"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	orgID, err := uuid.Parse(req.OrgID)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid organization ID")
		return
	}

	token, err := h.orgService.SwitchOrganization(r.Context(), authCtx.UserID, orgID)
	if err != nil {
		h.logger.Error("Failed to switch organization", "error", err)
		h.respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	h.respondJSON(w, http.StatusOK, map[string]string{"token": token})
}

func (h *OrganizationHandler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  data,
		"error": nil,
	})
}

func (h *OrganizationHandler) respondError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  nil,
		"error": map[string]string{"message": message},
	})
}

