# AI-SDLC-POC

> **AI-Driven Task Management API** — A NestJS proof-of-concept demonstrating AI-assisted SDLC by automatically enriching task descriptions with priority, estimated effort, and intelligent tagging.

## 🎯 Overview

This project showcases a production-style NestJS backend that integrates AI-powered task enrichment. Users submit minimal task information (title + optional description), and the system automatically generates:

- **Detailed descriptions** using contextual analysis
- **Priority levels** (Low, Medium, High) based on task keywords
- **Estimated hours** for task completion
- **Intelligent tags** for categorization

The implementation demonstrates:
- ✅ Clean NestJS modular architecture (TaskModule + AiModule)
- ✅ Declarative validation with class-validator
- ✅ Resilient AI fallback mechanism
- ✅ In-memory persistence (no database)
- ✅ RESTful API fully testable with curl

## 🚀 Quick Start

### Prerequisites

- Node.js 20.x LTS
- npm 9.x+

### Installation

```bash
# Clone the repository
git clone https://github.com/Parth-Simform-007/AI-SDLC-POC.git
cd AI-SDLC-POC

# Install dependencies
npm install

# Start development server
npm run start:dev
```

The API will be available at `http://localhost:3000`.

## 📖 API Documentation

### POST /tasks — Create an AI-Enriched Task

**Request:**
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Implement login API", "description": "Add JWT authentication"}'
```

**Response (HTTP 201):**
```json
{
  "id": "7542e6e7-d1b0-4c4f-92f8-0a2ef42c2bff",
  "title": "Implement login API",
  "description": "Add JWT authentication",
  "aiGeneratedDescription": "Implement secure authentication logic for: Implement login API",
  "priority": "High",
  "estimatedHours": 5,
  "tags": ["backend", "auth", "security"],
  "createdAt": "2026-04-22T10:00:00.000Z"
}
```

### GET /tasks — Retrieve All Tasks

**Request:**
```bash
curl http://localhost:3000/tasks
```

**Response (HTTP 200):**
```json
[
  {
    "id": "7542e6e7-d1b0-4c4f-92f8-0a2ef42c2bff",
    "title": "Implement login API",
    "description": "Add JWT authentication",
    "aiGeneratedDescription": "Implement secure authentication logic for: Implement login API",
    "priority": "High",
    "estimatedHours": 5,
    "tags": ["backend", "auth", "security"],
    "createdAt": "2026-04-22T10:00:00.000Z"
  }
]
```

## 🏗️ Architecture

### Project Structure

```
src/
├── main.ts                          # Bootstrap with global ValidationPipe
├── app.module.ts                    # Root module
├── ai/
│   ├── ai.module.ts                 # Exports AiService
│   ├── ai.service.ts                # Enrichment logic + fallback mock
│   └── ai.service.spec.ts           # Unit tests (6/6 passing)
└── task/
    ├── task.module.ts               # Imports AiModule
    ├── task.controller.ts           # POST /tasks, GET /tasks
    ├── task.service.ts              # Business logic, in-memory storage
    ├── dto/
    │   └── create-task.dto.ts       # Input validation with decorators
    └── models/
        └── task.model.ts            # Task interface (8 fields)
```

### Key Components

#### AiService (Enrichment Pipeline)

The `AiService` uses a keyword-based heuristic to generate enriched task metadata:

- **Auth keywords** (login, security, JWT, password) → Priority: High, Effort: 5 hours
- **UI keywords** (design, component, frontend, style) → Priority: Medium, Effort: 3 hours
- **Test keywords** (test, spec, coverage) → Priority: Low, Effort: 2 hours
- **Default** → Priority: Medium, Effort: 2 hours

**Fallback on Error**: If enrichment fails, returns a safe default:
```typescript
{
  detailedDescription: 'No AI description available.',
  priority: 'Medium',
  estimatedHours: 1,
  tags: ['general']
}
```

#### ValidationPipe (Global)

All endpoints are protected by NestJS `ValidationPipe` with:
- `whitelist: true` — strips unknown properties
- `transform: true` — auto-transforms input to DTO classes
- `@IsNotEmpty() @IsString()` — validates title is non-empty, non-whitespace

#### In-Memory Storage

Tasks are stored in a simple array within `TaskService` (singleton scope). 
- **Pros**: Zero overhead, fast, perfect for POC
- **Cons**: Data lost on restart (design constraint)

## 🧪 Testing

### Run Unit Tests

```bash
npm run test
```

**Test Coverage**: AiService enrichment, validation, fallback mechanism
```
PASS  src/ai/ai.service.spec.ts
  AiService
    ✓ should be defined
    enrichTask
      ✓ should return enrichment with High priority for auth-related tasks
      ✓ should return enrichment with Medium priority for frontend tasks
      ✓ should return default enrichment for generic tasks
      ✓ should return fallback enrichment when error occurs
      ✓ should handle description parameter gracefully

Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
```

### Manual Integration Test

```bash
# Happy path
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Build dashboard UI"}'
# → HTTP 201, tags: ["frontend", "ui"]

# Validation error
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": ""}'
# → HTTP 400, message: "title should not be empty"

# List all
curl http://localhost:3000/tasks
# → HTTP 200, JSON array of all tasks
```

## 📋 Success Criteria (All ✅)

| Criterion | Status | Details |
|-----------|--------|---------|
| **SC-001** | ✅ | Response time: 8ms (< 5 seconds) |
| **SC-002** | ✅ | Validation: 100% rejection of empty/missing title |
| **SC-003** | ✅ | All 8 fields in response; fallback on AI error |
| **SC-004** | ✅ | GET /tasks returns HTTP 200 array |
| **SC-005** | ✅ | Full workflow: curl create → curl list |
| **SC-006** | ✅ | Clean two-module structure (no cross-module leakage) |

## 🛠️ Available Scripts

```bash
# Development
npm run start:dev          # Start with hot reload
npm run build              # Build for production
npm start                  # Run production build

# Testing
npm run test               # Run Jest tests
npm run test:watch        # Watch mode
npm run test:cov          # Coverage report

# Linting
npm run lint               # ESLint check
npm run format             # Prettier format
```

## 🔑 Key Design Decisions

### 1. **Keyword-Based AI Heuristic (Not Real LLM)**
- **Why**: Fast, deterministic, no API keys needed for POC
- **Future**: Swap `generateEnrichment()` for OpenAI/Anthropic call

### 2. **In-Memory Storage (No Database)**
- **Why**: Simplicity, fast iteration, meets POC constraints
- **Future**: Add Prisma + PostgreSQL layer

### 3. **Fallback Mock on AI Error**
- **Why**: Constitution mandates resilience; no error surfaced to caller
- **How**: `try/catch` wraps enrichment; returns safe defaults

### 4. **Two Modular Services**
- **Why**: Clean separation of concerns; AiModule is self-contained
- **Structure**: `AiModule` exports `AiService` → `TaskModule` imports `AiModule`

## 📚 Documentation

- **[Constitution](./specs/001-ai-task-mgmt-api/plan.md)** — guiding principles and architecture
- **[Specification](./specs/001-ai-task-mgmt-api/spec.md)** — functional & non-functional requirements
- **[Data Model](./specs/001-ai-task-mgmt-api/data-model.md)** — entities and relationships
- **[REST API Contract](./specs/001-ai-task-mgmt-api/contracts/rest-api.md)** — endpoint specs
- **[Research & Decisions](./specs/001-ai-task-mgmt-api/research.md)** — design rationale
- **[Quickstart Guide](./specs/001-ai-task-mgmt-api/quickstart.md)** — step-by-step setup

## 📝 Implementation Notes

- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x (strict mode)
- **Validation**: class-validator + class-transformer
- **IDs**: uuid v9
- **Storage**: In-memory array (session scoped)
- **Testing**: Jest

## 🎓 Learning Objectives

This POC demonstrates:
1. **AI-augmented development** — automatic enrichment reduces manual effort
2. **Clean architecture** — modular design supports easy refactoring
3. **Resilient systems** — fallback mechanisms ensure stability
4. **Fast prototyping** — NestJS + CLI scaffolding enables rapid iteration
5. **API-first design** — RESTful endpoints testable via curl/Postman

## 🚀 Future Enhancements

- [ ] Real LLM integration (OpenAI GPT-4, Anthropic Claude)
- [ ] Database persistence (PostgreSQL + Prisma)
- [ ] Authentication & authorization
- [ ] Task update/delete endpoints
- [ ] Advanced filtering & pagination on GET /tasks
- [ ] Rate limiting & caching
- [ ] Task history & audit logs
- [ ] WebSocket notifications for task changes

## 📄 License

This project is open source and available without restriction.

## 🤝 Contributing

This is a proof-of-concept. For improvements or extensions, feel free to fork and submit pull requests.

---

**Created**: 2026-04-22  
**Author**: AI-SDLC-POC Contributors  
**Status**: Complete MVP ✅
