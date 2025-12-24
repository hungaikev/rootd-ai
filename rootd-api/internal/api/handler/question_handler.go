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

type QuestionHandler struct {
	questionService *service.QuestionService
	authService     *service.AuthService
	logger          *logger.Logger
}

func NewQuestionHandler(
	questionService *service.QuestionService,
	authService *service.AuthService,
	logger *logger.Logger,
) *QuestionHandler {
	return &QuestionHandler{
		questionService: questionService,
		authService:     authService,
		logger:          logger,
	}
}

func (h *QuestionHandler) RegisterRoutes(r chi.Router) {
	r.Group(func(r chi.Router) {
		r.Use(middleware.AuthMiddleware(h.authService))
		r.Post("/experiences/{experienceId}/questions", h.CreateQuestion)
		r.Get("/experiences/{experienceId}/questions", h.ListQuestions)
		r.Get("/questions/{id}", h.GetQuestion)
		r.Patch("/questions/{id}", h.UpdateQuestion)
		r.Delete("/questions/{id}", h.DeleteQuestion)
		r.Post("/experiences/{experienceId}/questions/reorder", h.ReorderQuestions)
	})
}

func (h *QuestionHandler) CreateQuestion(w http.ResponseWriter, r *http.Request) {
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

	var question domain.Question
	if err := json.NewDecoder(r.Body).Decode(&question); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	// Validate required fields
	if question.Title == "" && question.TextPrompt == "" {
		h.respondError(w, http.StatusBadRequest, "Title or text_prompt is required")
		return
	}

	// Ensure title is set (use text_prompt as fallback)
	if question.Title == "" {
		question.Title = question.TextPrompt
	}
	if question.TextPrompt == "" {
		question.TextPrompt = question.Title
	}

	// Ensure order is set (use display_order as fallback)
	if question.Order == 0 && question.DisplayOrder > 0 {
		question.Order = question.DisplayOrder
	}
	if question.DisplayOrder == 0 && question.Order > 0 {
		question.DisplayOrder = question.Order
	}

	// Validate question type
	if !question.Type.IsValid() {
		h.respondError(w, http.StatusBadRequest, "Invalid question type")
		return
	}

	createdQuestion, err := h.questionService.CreateQuestion(
		r.Context(),
		experienceID,
		&question,
	)
	if err != nil {
		h.logger.Error("Failed to create question", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to create question")
		return
	}

		h.respondJSON(w, http.StatusCreated, createdQuestion)
}

func (h *QuestionHandler) ListQuestions(w http.ResponseWriter, r *http.Request) {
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

	questions, err := h.questionService.ListQuestions(r.Context(), experienceID)
	if err != nil {
		h.logger.Error("Failed to list questions", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to list questions")
		return
	}

	h.respondJSON(w, http.StatusOK, questions)
}

func (h *QuestionHandler) GetQuestion(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid question ID")
		return
	}

	question, err := h.questionService.GetQuestion(r.Context(), id)
	if err != nil {
		h.logger.Error("Failed to get question", "error", err)
		h.respondError(w, http.StatusNotFound, "Question not found")
		return
	}

	h.respondJSON(w, http.StatusOK, question)
}

func (h *QuestionHandler) UpdateQuestion(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid question ID")
		return
	}

	var updates domain.Question
	if err := json.NewDecoder(r.Body).Decode(&updates); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	question, err := h.questionService.GetQuestion(r.Context(), id)
	if err != nil {
		h.respondError(w, http.StatusNotFound, "Question not found")
		return
	}

	// Apply updates (only non-zero/non-empty fields)
	if updates.Type != "" && updates.Type.IsValid() {
		question.Type = updates.Type
	}
	if updates.Title != "" {
		question.Title = updates.Title
	}
	if updates.TextPrompt != "" {
		question.TextPrompt = updates.TextPrompt
	}
	if updates.Description != "" {
		question.Description = updates.Description
	}
	if updates.Order > 0 {
		question.Order = updates.Order
		question.DisplayOrder = updates.Order
	}
	if updates.DisplayOrder > 0 && question.Order == 0 {
		question.Order = updates.DisplayOrder
		question.DisplayOrder = updates.DisplayOrder
	}
	if updates.Options != nil {
		question.Options = updates.Options
	}
	if updates.Config != nil {
		question.Config = updates.Config
	}
	if updates.Validation != nil {
		question.Validation = updates.Validation
	}
	if updates.Logic != nil {
		question.Logic = updates.Logic
	}
	if updates.Placeholder != "" {
		question.Placeholder = updates.Placeholder
	}
	if updates.DefaultValue != nil {
		question.DefaultValue = updates.DefaultValue
	}
	if updates.HelpText != "" {
		question.HelpText = updates.HelpText
	}
	// Boolean fields - check if explicitly set (use pointer or separate field)
	question.Required = updates.Required
	question.Disabled = updates.Disabled
	question.Hidden = updates.Hidden
	question.ReadOnly = updates.ReadOnly

	if err := h.questionService.UpdateQuestion(r.Context(), question); err != nil {
		h.logger.Error("Failed to update question", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to update question")
		return
	}

	h.respondJSON(w, http.StatusOK, question)
}

func (h *QuestionHandler) DeleteQuestion(w http.ResponseWriter, r *http.Request) {
	authCtx := middleware.GetAuthContext(r)
	if authCtx == nil {
		h.respondError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	idStr := chi.URLParam(r, "id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid question ID")
		return
	}

	if err := h.questionService.DeleteQuestion(r.Context(), id); err != nil {
		h.logger.Error("Failed to delete question", "error", err)
		h.respondError(w, http.StatusNotFound, "Question not found")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *QuestionHandler) ReorderQuestions(w http.ResponseWriter, r *http.Request) {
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

	var req struct {
		QuestionIDs []string `json:"question_ids"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	questionIDs := make([]uuid.UUID, len(req.QuestionIDs))
	for i, idStr := range req.QuestionIDs {
		id, err := uuid.Parse(idStr)
		if err != nil {
			h.respondError(w, http.StatusBadRequest, "Invalid question ID")
			return
		}
		questionIDs[i] = id
	}

	if err := h.questionService.ReorderQuestions(r.Context(), experienceID, questionIDs); err != nil {
		h.logger.Error("Failed to reorder questions", "error", err)
		h.respondError(w, http.StatusInternalServerError, "Failed to reorder questions")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *QuestionHandler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  data,
		"error": nil,
	})
}

func (h *QuestionHandler) respondError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"data":  nil,
		"error": map[string]string{"message": message},
	})
}

