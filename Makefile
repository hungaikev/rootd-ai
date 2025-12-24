.PHONY: help setup backend frontend infra up down clean migrate-up migrate-down migrate-create

help:
	@echo "Rootd Research OS - Development Commands"
	@echo ""
	@echo "  make setup         - Initial setup (install deps, copy env files)"
	@echo "  make infra         - Start infrastructure (PostgreSQL, Redis)"
	@echo "  make backend       - Run backend server"
	@echo "  make frontend      - Run frontend dev server"
	@echo "  make migrate-up    - Run database migrations"
	@echo "  make migrate-down  - Rollback last migration"
	@echo "  make migrate-create - Create new migration (usage: make migrate-create NAME=migration_name)"
	@echo "  make up            - Start all services"
	@echo "  make down          - Stop all services"
	@echo "  make clean         - Clean up volumes and containers"

setup:
	@echo "Setting up project..."
	@cd rootd-api && go mod download
	@cd rootd-web && npm install
	@echo "Done! Don't forget to copy .env.example files"

infra:
	@echo "Starting infrastructure services..."
	docker-compose up -d
	@echo "PostgreSQL and Redis are running"

backend:
	@echo "Starting backend server..."
	cd rootd-api && go run cmd/api/main.go

frontend:
	@echo "Starting frontend dev server..."
	cd rootd-web && npm run dev

migrate-up:
	@echo "Running database migrations..."
	cd rootd-api && migrate -path migrations -database "postgres://rootd:rootd@localhost:5432/rootd?sslmode=disable" up

migrate-down:
	@echo "Rolling back last migration..."
	cd rootd-api && migrate -path migrations -database "postgres://rootd:rootd@localhost:5432/rootd?sslmode=disable" down 1

migrate-create:
	@if [ -z "$(NAME)" ]; then \
		echo "Error: NAME is required. Usage: make migrate-create NAME=migration_name"; \
		exit 1; \
	fi
	@echo "Creating migration: $(NAME)..."
	cd rootd-api && migrate create -ext sql -dir migrations -seq $(NAME)

up: infra
	@echo "All services starting..."

down:
	@echo "Stopping services..."
	docker-compose down

clean:
	@echo "Cleaning up..."
	docker-compose down -v
	@echo "Volumes removed"

