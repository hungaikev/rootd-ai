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

type ResponseHandler struct {
	responseService *service.ResponseService
	authService     *service.AuthService
	logger          *logger.Logger
}

func NewResponseHandler(responseService *service.ResponseService, authService *service.AuthService, logger *logger.Logger) *ResponseHandler {
	return &ResponseHandler{
		responseService: responseService,
		authService:     authService,
		logger:          logger,
	}
}

func (h *ResponseHandler) RegisterRoutes(r chi.Router) {
	// Public routes (no auth required)
	r.Post("/public/responses", h.CreateResponse)
	r.Post("/public/responses/{id}/answers", h.SubmitAnswers)
	r.Patch("/public/responses/{id}", h.CompleteResponse)
	r.Get("/public/responses/{id}", h.GetResponse)

	// Protected routes (auth required)
	r.Group(func(r chi.Router) {
		r.Use(middleware.AuthMiddleware(h.authService))
		r.Get("/experiences/{experienceId}/responses", h.ListResponsesByExperience)
		r.Get("/questions/{questionId}/responses", h.ListResponsesByQuestion)
		r.Get("/responses/{id}", h.GetResponseWithAnswers)
		r.Get("/responses/{id}/answers", h.GetResponseAnswers)
		r.Delete("/responses/{id}", h.DeleteResponse)
	})
}

func (h *ResponseHandler) CreateResponse(w http.ResponseWriter, r *http.Request) {
	var req domain.CreateResponseRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if req.ExperienceID == uuid.Nil {
		h.respondError(w, http.StatusBadRequest, "experience_id is required")
		return
	}

	// Extract metadata from request (device, IP, etc.)
	if req.Metadata == nil {
		req.Metadata = make(map[string]interface{})
	}
	req.Metadata["ip"] = r.RemoteAddr
	req.Metadata["user_agent"] = r.UserAgent()

	response, err := h.responseService.CreateResponse(r.Context(), &req)
	if err != nil {
		h.logger.Error("Failed to create response", "error", err)
		h.respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	h.respondJSON(w, http.StatusCreated, response)
}

func (h *ResponseHandler) SubmitAnswers(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	responseID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid response ID")
		return
	}

	var req domain.SubmitAnswersRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if len(req.Answers) == 0 {
		h.respondError(w, http.StatusBadRequest, "At least one answer is required")
		return
	}

	if err := h.responseService.SubmitAnswers(r.Context(), responseID, req.Answers); err != nil {
		h.logger.Error("Failed to submit answers", "error", err)
		h.respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *ResponseHandler) CompleteResponse(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	responseID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid response ID")
		return
	}

	if err := h.responseService.CompleteResponse(r.Context(), responseID); err != nil {
		h.logger.Error("Failed to complete response", "error", err)
		h.respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *ResponseHandler) GetResponse(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	responseID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid response ID")
		return
	}

	response, err := h.responseService.GetResponse(r.Context(), responseID)
	if err != nil {
		h.logger.Error("Failed to get response", "error", err)
		h.respondError(w, http.StatusNotFound, "Response not found")
		return
	}

	h.respondJSON(w, http.StatusOK, response)
}

func (h *ResponseHandler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  data,
		"error": nil,
	})
}

func (h *ResponseHandler) ListResponsesByExperience(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	experienceIDStr := chi.URLParam(r, "experienceId")
	experienceID, err := uuid.Parse(experienceIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid experience ID")
		return
	}

	responses, err := h.responseService.GetResponsesByExperienceID(r.Context(), experienceID)
	if err != nil {
		h.logger.Error("Failed to get responses", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to get responses")
		return
	}

	h.respondJSON(w, http.StatusOK, responses)
}

func (h *ResponseHandler) ListResponsesByQuestion(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	questionIDStr := chi.URLParam(r, "questionId")
	questionID, err := uuid.Parse(questionIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid question ID")
		return
	}

	responses, err := h.responseService.GetResponsesByQuestionID(r.Context(), questionID)
	if err != nil {
		h.logger.Error("Failed to get responses", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to get responses")
		return
	}

	h.respondJSON(w, http.StatusOK, responses)
}

func (h *ResponseHandler) GetResponseWithAnswers(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	responseID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid response ID")
		return
	}

	response, err := h.responseService.GetResponse(r.Context(), responseID)
	if err != nil {
		h.logger.Error("Failed to get response", "error", err)
		h.respondError(w, http.StatusNotFound, "Response not found")
		return
	}

	answers, err := h.responseService.GetResponseAnswers(r.Context(), responseID)
	if err != nil {
		h.logger.Error("Failed to get answers", "error", err)
		// Continue without answers
	}

	responseWithAnswers := map[string]interface{}{
		"response": response,
		"answers":  answers,
	}

	h.respondJSON(w, http.StatusOK, responseWithAnswers)
}

func (h *ResponseHandler) GetResponseAnswers(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	responseID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid response ID")
		return
	}

	answers, err := h.responseService.GetResponseAnswers(r.Context(), responseID)
	if err != nil {
		h.logger.Error("Failed to get answers", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to get answers")
		return
	}

	h.respondJSON(w, http.StatusOK, answers)
}

func (h *ResponseHandler) DeleteResponse(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	responseID, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid response ID")
		return
	}

	if err := h.responseService.DeleteResponse(r.Context(), responseID); err != nil {
		h.logger.Error("Failed to delete response", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to delete response")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *ResponseHandler) respondError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  nil,
		"error": map[string]string{"message": message},
	})
}

