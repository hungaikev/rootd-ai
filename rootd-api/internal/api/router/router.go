package router

import (
	"github.com/go-chi/chi/v5"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/api/handler"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/service"
	"github.com/hungaikev/rootd-ai/rootd-api/pkg/logger"
)

func New(
	logger *logger.Logger,
	authService *service.AuthService,
	userRepo repository.UserRepository,
	orgRepo repository.OrganizationRepository,
	projectRepo repository.ProjectRepository,
	experienceRepo repository.ExperienceRepository,
	questionRepo repository.QuestionRepository,
	responseRepo repository.ResponseRepository,
	answerRepo repository.AnswerRepository,
	respondentRepo repository.RespondentRepository,
	jobRepo repository.JobRepository,
	aiService *service.AIService,
	jobService *service.JobService,
) *chi.Mux {
	r := chi.NewRouter()

	// Initialize services
	orgService := service.NewOrganizationService(orgRepo, userRepo, authService)
	projectService := service.NewProjectService(projectRepo)
	experienceService := service.NewExperienceService(experienceRepo, projectRepo)
	questionService := service.NewQuestionService(questionRepo, experienceRepo)
	responseService := service.NewResponseService(responseRepo, answerRepo, respondentRepo, experienceRepo, questionRepo)
	analyticsService := service.NewAnalyticsService(projectRepo, experienceRepo, questionRepo, responseRepo, answerRepo)

	// Initialize handlers
	authHandler := handler.NewAuthHandler(authService, logger)
	orgHandler := handler.NewOrganizationHandler(orgService, authService, logger)
	projectHandler := handler.NewProjectHandler(projectService, authService, logger)
	experienceHandler := handler.NewExperienceHandler(experienceService, projectService, questionService, authService, logger)
	questionHandler := handler.NewQuestionHandler(questionService, authService, logger)
	responseHandler := handler.NewResponseHandler(responseService, authService, logger)
	aiHandler := handler.NewAIHandler(jobService, authService, logger)
	insightsHandler := handler.NewInsightsHandler(analyticsService, authService, logger)

	// Public routes (no auth required)
	authHandler.RegisterRoutes(r)
	experienceHandler.RegisterRoutes(r) // Public short code route
	responseHandler.RegisterRoutes(r)   // Public response endpoints

	// Protected routes (auth required)
	orgHandler.RegisterRoutes(r)
	projectHandler.RegisterRoutes(r)
	experienceHandler.RegisterRoutes(r)
	questionHandler.RegisterRoutes(r)
	responseHandler.RegisterRoutes(r)
	aiHandler.RegisterRoutes(r)
	insightsHandler.RegisterRoutes(r)

	return r
}
