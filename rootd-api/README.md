# Rootd API

Backend API service for Rootd Research OS.

## Tech Stack

- **Language**: Go 1.21+
- **Web Framework**: Chi
- **Database**: PostgreSQL (pgx driver)
- **Migrations**: golang-migrate

## Setup

1. Install dependencies:
```bash
go mod download
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration

4. Run migrations:
```bash
migrate -path migrations -database "postgres://user:pass@localhost/rootd?sslmode=disable" up
```

5. Run the server:
```bash
go run cmd/api/main.go
```

The API will be available at `http://localhost:8080`

## Project Structure

```
rootd-api/
├── cmd/api/          # Application entry point
├── internal/         # Private application code
│   ├── api/          # HTTP handlers and routing
│   ├── config/       # Configuration management
│   ├── domain/       # Domain models and interfaces
│   ├── repository/   # Data access layer
│   └── service/      # Business logic
├── pkg/              # Public library code
│   └── logger/       # Structured logging
└── migrations/       # Database migrations
```

