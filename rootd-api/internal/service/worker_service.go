package service

import (
	"context"
	"log"
	"time"

	"github.com/hungaikev/rootd-ai/rootd-api/internal/domain"
	"github.com/hungaikev/rootd-ai/rootd-api/internal/repository"
)

type WorkerService struct {
	jobRepo    repository.JobRepository
	jobService *JobService
}

func NewWorkerService(
	jobRepo repository.JobRepository,
	jobService *JobService,
) *WorkerService {
	return &WorkerService{
		jobRepo:    jobRepo,
		jobService: jobService,
	}
}

func (w *WorkerService) Start(ctx context.Context) {
	ticker := time.NewTicker(2 * time.Second) // Poll every 2 seconds
	defer ticker.Stop()

	log.Println("Worker service started")

	for {
		select {
		case <-ctx.Done():
			log.Println("Worker service stopped")
			return
		case <-ticker.C:
			w.processPendingJobs(ctx)
		}
	}
}

func (w *WorkerService) processPendingJobs(ctx context.Context) {
	jobs, err := w.jobRepo.GetPendingJobs(ctx)
	if err != nil {
		log.Printf("Error fetching pending jobs: %v", err)
		return
	}

	for _, job := range jobs {
		// Process job in background
		go func(j *domain.AIJob) {
			if err := w.jobService.ProcessJob(ctx, j); err != nil {
				log.Printf("Error processing job %s: %v", j.ID.String(), err)
			} else {
				log.Printf("Job %s completed successfully", j.ID.String())
			}
		}(&job)
	}
}
