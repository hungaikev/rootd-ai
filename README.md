# Rootd Research OS

AI-native research platform designed to automate the creation, distribution, and analysis of surveys, forms, and interviews.

## Architecture

- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Go (Chi router) + PostgreSQL + Redis
- **AI**: OpenAI/Anthropic integration for survey generation and insights

## Quick Start

### Prerequisites

- Go 1.21+
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL client tools (for migrations)

### Setup

1. **Start infrastructure services:**
```bash
docker-compose up -d
```

2. **Backend setup:**
```bash
cd rootd-api
cp .env.example .env
# Edit .env with your configuration
go mod download
# Run migrations when ready
```

3. **Frontend setup:**
```bash
cd rootd-web
cp .env.example .env.local
# Edit .env.local with your configuration
npm install
```

### Development

**Start backend:**
```bash
cd rootd-api
go run cmd/api/main.go
```

**Start frontend:**
```bash
cd rootd-web
npm run dev
```

- Backend API: `http://localhost:8080`
- Frontend App: `http://localhost:3000`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

## Project Structure

```
rootd-ai/
├── rootd-api/          # Go backend service
├── rootd-web/          # Next.js frontend application
├── docs/               # Documentation
└── docker-compose.yml  # Local development infrastructure
```

