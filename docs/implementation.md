# Rootd Research OS Technical Specification

**Version:** 1.0.0-draft
**Date:** 2025-12-24
**Status:** In Progress

---

## 1. High-Level System Architecture

Rootd Research OS is a multi-tenant, AI-native research platform designed to automate the creation, distribution, and analysis of surveys, forms, and interviews.

### 1.1 System Context Diagram

The system follows a modern decoupled architecture with a Next.js frontend and a Go backend, orchestrating various AI providers and optional Web3 services.

```mermaid
graph TD
    Client[User Browser / Mobile] -->|HTTPS| CDN[CDN / Edge]
    CDN -->|Next.js App| FE[Frontend: Next.js + Tailwind + shadcn]
    
    subgraph "Rootd Infrastructure"
        FE -->|REST API / JSON| API[Backend API Gateway: Go]
        
        API -->|Auth/RBAC| Auth[Auth Service]
        API -->|Business Logic| Core[Core Services: Project, Survey, Response]
        API -->|Async Jobs| Worker[Worker Service: Go]
        
        Core -->|Persist| PG[(PostgreSQL: Application Data)]
        Core -->|Cache| Redis[(Redis: Cache & Rate Limiting)]
        
        Worker -->|AI Generation| AI[AI Providers (OpenAI, Anthropic)]
        Worker -->|Web3 | Chain[Blockchain / Verifiable Log]
    end
    
    External[External Integrations] -->|Webhooks / API| API
```

### 1.2 Component Interaction

1.  **Next.js Frontend**: Serves the application shell and static assets. Uses React Server Components (RSC) for data fetching where SEO and initial load performance matter, and Client Components for rich interactive editors (forms, surveys). Integrates with backend via stateless HTTP APIs using cookies for session management.
2.  **Go Backend**: The source of truth for all business logic, data persistence, and orchestration. Exposes a RESTful JSON API.
    *   **Handlers**: Parse requests, validate inputs, invoke services.
    *   **Services**: Implement domain logic (e.g., "Create Project", "Calculate NPS").
    *   **Repositories**: Handle SQL queries and data access.
3.  **Multi-Tenancy**:
    *   **Organization Level**: Top-level tenant. Data is logically isolated by `org_id` in the database.
    *   **Workspace/Project**: Sub-groupings within an org.
    *   **Environments**: Physical separation of resources for `dev`, `stage`, and `prod`.

### 1.3 Request Lifecycle Example (Create Project)
1.  **User Action**: User submits "Goal: Market research for coffee shop" in Frontend.
2.  **Frontend**: POSTs to `/api/v1/ai/create-project`.
3.  **Backend**: 
    *   Validates JWT and Org permissions.
    *   Enqueues an AI generation job.
4.  **Worker**: 
    *   Picks up job. 
    *   Calls LLM to generate survey questions and structure. 
    *   Saves draft `Project` and `Questions` to DB.
5.  **Frontend**: Polling/Server-Sent Events (SSE) receives "Ready" state and renders the blueprint.

---

## 2. Frontend Architecture (Next.js + Tailwind + shadcn)

### 2.1 Technology Stack
*   **Framework**: Next.js (App Router)
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS
*   **UI Components**: shadcn/ui (Radix UI primitives)
*   **Animations**: Framer Motion
*   **Data Fetching**: React Query (TanStack Query) for client-side, standard `fetch` for server components.
*   **Forms**: React Hook Form + Zod validation.

### 2.2 Directory Structure
```
rootd-web/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # Public auth routes (login, register)
│   ├── (dashboard)/            # Protected app routes
│   │   ├── [orgId]/            # Tenant context
│   │   │   ├── projects/       # Project lists & details
│   │   │   ├── settings/       # Org settings
│   │   │   └── layout.tsx      # Dashboard shell
│   ├── api/                    # Proxy routes (if needed)
│   ├── globals.css             # Tailwind imports
│   └── layout.tsx              # Root layout
├── components/                 # Shared components
│   ├── ui/                     # shadcn/ui primitives (Button, Input)
│   ├── shared/                 # App-wide shared (Header, Sidebar)
│   └── domains/                # Business-specific components
│       ├── survey/             # Survey renderer, question types
│       └── analytics/          # Charts, data tables
├── lib/                        # Utilities
│   ├── api.ts                  # Axios/Fetch wrapper
│   ├── utils.ts                # cn() class merger
│   └── hooks/                  # Custom React hooks
├── public/                     # Static assets
└── types/                      # Global TypeScript definitions
```

### 2.3 Key Considerations
*   **Theming**: Tailwind config defined in `tailwind.config.ts`, extending default generic colors with Rootd brand colors (Violent, Indigo, Slate). Dark mode support via `next-themes`.
*   **State Management**: 
    *   **Server State**: Handled by React Query (caching, invalidation).
    *   **UI State**: Local `useState` or `useReducer` for complex interactions (survey building).
    *   **Global App State**: React Context for AuthUser, CurrentOrg, Theme.
*   **Routing Strategy**: 
    *   `/login`, `/register`: Auth.
    *   `/:orgId/dashboard`: Org overview.
    *   `/:orgId/projects/:projectId`: Project workbench.
    *   `/s/:shortCode`: Public survey response link (special layout, no auth required).

---

## 3. Backend Architecture (Go)

### 3.1 Technology Stack
*   **Language**: Go (Golang)
*   **Web Framework**: `chi` (lightweight, idiomatic routing) or `echo` (full-featured). *Recommendation: Chi for standard library compatibility.*
*   **Database**: PostgreSQL (Driver: `pgx`, ORM: `sqlc` or `gorm` - *Recommendation: sqlc/pgx for type-safety and performance*).
*   **Serialization**: Standard `encoding/json`.

### 3.2 Package Structure (Clean Architecture/Standard Go Layout)
```
rootd-api/
├── cmd/
│   └── api/                # Main entry point
│       └── main.go
├── internal/
│   ├── config/             # Env var parsing
│   ├── domain/             # Core business models (structs, interfaces)
│   │   ├── particular.go
│   │   └── user.go
│   ├── api/                # HTTP Layer
│   │   ├── handler/        # Request handlers (controllers)
│   │   ├── middleware/     # Auth, Logging, CORS
│   │   └── router.go       # Route definitions
│   ├── service/            # Business Logic
│   │   ├── project_service.go
│   │   └── ai_service.go
│   └── repository/         # Data Access Layer
│       ├── postgres/       # SQL implementations
│       └── redis/          # Cache implementations
├── pkg/                    # Public shared code
│   └── logger/             # Structured logger setup
└── migrations/             # SQL migration files
```

### 3.3 Middleware & Cross-Cutting Concerns
*   **Authentication**: Validates Authorization header (Bearer token). Decodes JWT, extracts `user_id` and `org_id`.
*   **Context Propagation**: Stores AuthUser info in `context.Context` for handlers and repositories.
*   **Logging**: Structured JSON logging (Slog or Zap). Includes `request_id`, `method`, `path`, `latency`.
*   **Rate Limiting**: Redis-backed sliding window limiter per IP or per Org.

### 3.4 Multi-Tenancy Strategy
*   **Data Isolation**: Every query MUST include `org_id` in the WHERE clause.
    *   `SELECT * FROM projects WHERE id = $1 AND org_id = $2`
*   **Auth Enforcement**: Middleware puts `org_id` in context. Service layer checks `user.HasPermission(org_id, action)`.

---

## 4. Domain Models & Data Schema

### 4.1 Core Entities (ER Diagram)
*Text-based representation of key relationships.*

```mermaid
erDiagram
    Organization ||--|{ User : "has members"
    Organization ||--|{ Project : "owns"
    Project ||--|{ Experience : "contains"
    Experience ||--|{ Question : "consists of"
    Experience ||--|{ Response : "receives"
    Response ||--|{ Answer : "contains"
    Response }|--|| Respondent : "submitted by"
```

### 4.2 Entity Definitions

#### Organization
*   **Purpose**: Top-level tenant.
*   **Fields**: `id` (UUID), `name`, `billing_plan`, `settings` (JSONB), `created_at`.
*   **Constraints**: One-to-many with Users/Projects. Unique `api_keys`.

#### User
*   **Purpose**: A staff member accessing the dashboard.
*   **Fields**: `id`, `email`, `password_hash`, `role` (Admin/Editor/Viewer), `org_id`.

#### Project
*   **Purpose**: Container for a research goal.
*   **Fields**: `id`, `org_id`, `name`, `gola_description`, `status` (Draft/Active/Archived).

#### Experience (Survey/Form/Interview/Poll)
*   **Purpose**: A specific interaction unit.
*   **Fields**: `id`, `project_id`, `type` (SURVEY, FORM, INTERVIEW, POLL), `schema_version`, `ui_config` (JSONB - theme, layout).

#### Question
*   **Purpose**: Atomic input unit.
*   **Fields**: `id`, `experience_id`, `type` (multiple_choice, text, rating, voice), `text_prompt`, `options` (JSONB), `ai_config` (JSONB - for follow-up logic).

#### Response
*   **Purpose**: A session of a respondent filling out an experience.
*   **Fields**: `id`, `experience_id`, `respondent_id`, `started_at`, `completed_at`, `metadata` (device, geo).

#### Answer
*   **Purpose**: Specific value for a question.
*   **Fields**: `response_id`, `question_id`, `value_text`, `value_number`, `value_json` (for richer types).

#### Respondent
*   **Purpose**: The end-user (optionally anonymous or identified).
*   **Fields**: `id`, `email_hash` (if collected), `web3_wallet_address` (optional), `trust_score`.

### 4.3 Database Schema (Key Tables)
```sql
CREATE TABLE organizations (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    settings JSONB
    -- ...
);

CREATE TABLE projects (
    id UUID PRIMARY KEY,
    org_id UUID REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    -- ...
    INDEX (org_id)
);

CREATE TABLE experiences (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    type VARCHAR(50) NOT NULL, -- 'SURVEY', 'FORM'
    is_conversational BOOLEAN DEFAULT FALSE,
    -- ...
);
```

---

## 5. API Design (REST) – Endpoints & Contracts

### 5.1 Base path: `/api/v1`
All responses follow a standard envelope:
```json
{
  "data": { ... },
  "error": null,
  "meta": { "page": 1, "total": 100 }
}
```

### 5.2 Auth & Organizations
*   `POST /auth/login`: Exchange creds for JWT.
*   `GET /orgs/me`: Get current org details.

### 5.3 Projects & Experiences
*   `GET /projects`: List projects (Auth required).
*   `POST /projects`: Create new project.
*   `GET /projects/{id}/experiences`: List surveys/forms in project.
*   `GET /experiences/{id}`: Get config and question schema.

### 5.4 AI Creation Endpoints
*   `POST /ai/create-project`: **(Async)**
    *   **Body**: `{ "goal": "Employee satisfaction", "source_url": "..." }`
    *   **Response**: `{ "job_id": "job_123" }`
*   `GET /ai/jobs/{job_id}`: Check status.

### 5.5 Survey & Response (Public/Private)
*   `GET /public/experiences/{short_code}`: Fetch survey schema for rendering.
*   `POST /public/responses`: specific endpoint for starting a session.
*   `POST /public/responses/{id}/answers`: Submit answers (batch or single).
    *   **Body**: `{ "answers": [{ "question_id": "q1", "value": "Strongly Agree" }] }`

### 5.6 Insights
*   `GET /projects/{id}/insights`: Fetch pre-calculated stats.
*   `POST /ai/ask-data`: Chat with project data.
    *   **Body**: `{ "project_id": "...", "query": "What do users dislike?" }`

### 5.7 Webhooks & Integrations
*   `POST /orgs/webhooks`: Register a URL for events like `response.completed`.

---

## 6. AI Integration Design

Rootd utilizes LLMs for three distinct phases: **Creation**, **Interaction**, and **Analysis**.

### 6.1 AI Creation Hub
This is an offline/async process initiated by the researcher.
*   **Input**: Goal string (e.g., "Survey about remote work challenges") or File Upload (PDF/Docx).
*   **Process**:
    1.  **Ingestion**: If file, parse text content.
    2.  **Prompt Engineering**: Construct a context-rich prompt: "You are an expert user researcher. Design a balanced survey for [Goal]. Include demographic, Likert scale, and open-ended questions."
    3.  **Generation**: LLM returns a JSON object adhering to the `Experience` schema (Questions, Options, Logic).
    4.  **Refinement**: User requests changes ("Make it friendlier"), triggered via `/ai/optimize-questions`.

### 6.2 Conversational / Follow-up Logic
Real-time AI usage during data collection.
*   **Deep Dives**: If a respondent selects "Very Dissatisfied", an async background call generates a tailored follow-up question: "We're sorry to hear that. Could you elaborate on what specifically went wrong with [Aspect]?"
*   **Latency Control**: To maintain responsiveness, follow-ups are pre-generated or streamed. Critical path must not block on LLM.

### 6.3 Post-hoc Insights
Batch processing of accumulated response data.
*   **Clustering**: Vectorize open-text answers to find semantic clusters ("Pricing issues", "UX bugs").
*   **Sentiment Analysis**: Tag every text response with `Positive`, `Negative`, `Neutral`.
*   **Narrative Gen**: Aggregate stats + clusters into a drafted PDF report content.

### 6.4 Data Privacy in AI
*   **PII Stripping**: Before sending text to LLMs, run PII detection (RegEx/NER) to replace names/emails with `[REDACTED]`.
*   **Opt-out**: Organizations can configure "No AI Data processing" which disables these features.

---

## 7. Privacy, Security & Web3 Design

### 7.1 Encryption & Access Control
*   **Encryption at Rest**: All DB volumes encrypted. PII fields (email, phone) columns are encrypted using `pgcrypto` or application-side keys.
*   **Org Keys**: Each Organization has a unique encryption key hierarchy.
*   **RBAC**: Strict Role-Based Access Control.
    *   `Viewer`: Read-only aggregate data.
    *   `Analyst`: Read individual responses (with PII potentially masked).
    *   `Admin`: Full access.

### 7.2 Web3 Integration (The "Verifiable" Badge)
For researchers needing high-integrity proof of data collection.
*   **Hashing Pipeline**:
    1.  Upon `response.completed`, the system calculates a SHA-256 hash of the payload: `Hash(answers + timestamp + nonce)`.
    2.  This hash is stored in the `Response` record.
*   **Merkle Tree Rollup**:
    *   Periodically (e.g., hourly), all new hashes for a Project are shaped into a Merkle Tree.
    *   The **Merkle Root** is written to a public blockchain (e.g., Polygon, Base, or a generic transparency log) via a smart contract.
*   **Verification UI**:
    *   Respondents receive a receipt ID.
    *   They can check this ID against the on-chain Merkle Root to prove their opinion was "counted" and not altered.

---

## 8. Analytics & Insights Architecture

### 8.1 Data Pipeline
1.  **Ingestion**: `valid_response` event triggers ingestion worker.
2.  **Raw Store**: PostgreSQL `answers` table (normalized).
3.  **Aggregation**: Incremental materialization.
    *   Update `question_stats` table: increment counts for chosen options.
    *   Update `project_stats`: increment `total_responses`, adjust `completion_rate`.
4.  **Export**: Background job flows data to CSV/Excel generation.

### 8.2 AI Summaries
*   **Trigger**: User clicks "Generate Summary" or scheduled nightly.
*   **Process**:
    *   Fetch last N text answers.
    *   Send to LLM with prompt: "Summarize the top 3 themes from these responses."
    *   Store result in `Insight` entity.

---

## 9. Integration & Extensibility

### 9.1 Webhook System
Rootd provides a robust webhook engine to allow real-time syncing of data to external tools (Slack, HubSpot, Custom APIs).
*   **Events**: `response.completed`, `project.published`, `insight.generated`.
*   **Payload Structure**:
    ```json
    {
      "event_id": "evt_123",
      "type": "response.completed",
      "timestamp": "2025-12-24T10:00:00Z",
      "data": { "response_id": "r_999", "project_id": "p_111", ... }
    }
    ```
*   **Reliability**: Exponential backoff retries for up to 24 hours.

### 9.2 API Access
*   **API Keys**: Admins can generate scoped API keys (`read:responses`, `write:projects`). These keys are used in the `Authorization` header as `Bearer sk_live_...`.

### 9.3 Future Native Integrations
*   **CRM (Salesforce/HubSpot)**: Two-way sync of respondent data.
*   **Messaging (Twilio/WhatsApp)**: Direct distribution of survey links.
*   **Incentives (Tremendous/Crypto)**: Automated payout triggering.

---

## 10. Non-functional Requirements

### 10.1 Performance Targets
*   **Survey Load Time**: < 800ms (LCP) for public survey links. Achieved via Next.js Edge Caching and minimal client JS.
*   **Submission Latency**: < 200ms for response capture.
*   **Insight Generation**: < 10s for on-demand AI summaries (streaming UI updates).

### 10.2 Scalability
*   **Horizontal Scaling**: Go API services are stateless and can scale horizontally on demand (Kubernetes/Serverless).
*   **Database**: PostgreSQL read replicas for heavy analytics queries.
*   **Caching**: Aggressive caching of Survey Schemas in Redis/Edge (TTL 1 hour with purge on update).

### 10.3 Observability
*   **Tracing**: OpenTelemetry integration to trace requests from Next.js -> Go API -> DB/AI Provider.
*   **Metrics**: Prometheus metrics for `http_request_duration_seconds`, `active_surveys`, `ai_token_usage`.

### 10.4 Testing Strategy
*   **Unit Tests**: Go `testing` package for business logic (Services). Vitest for React components.
*   **Integration Tests**: Test API endpoints with a real ephemeral DB.
*   **E2E Tests**: Playwright for critical critical User Flows (Create Project -> Publish -> Submit Response).
