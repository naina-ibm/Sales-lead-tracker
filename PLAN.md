# Sales Lead Tracker - Bob-A-Thon Project Plan

## Project Overview
A sales lead tracking application for financial services with pipeline management, interaction tracking, and analytics dashboard.

**Key Features:**
- Lead management with contact information
- Pipeline stages: New → Contacted → Qualified → Proposal → Closed
- Interaction and notes tracking
- Lead value and probability tracking
- Analytics dashboard with charts and metrics

**Technology Stack:**
- Backend: Python FastAPI
- Frontend: React with TypeScript
- Database: PostgreSQL
- ORM: SQLAlchemy
- Migrations: Alembic

---

## 1. Project Directory Structure

```
sales-lead-tracker/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI application entry point
│   │   ├── config.py               # Configuration settings
│   │   ├── database.py             # Database connection setup
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── lead.py             # Lead model
│   │   │   └── interaction.py      # Interaction model
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── lead.py             # Pydantic schemas for leads
│   │   │   ├── interaction.py      # Pydantic schemas for interactions
│   │   │   └── analytics.py        # Pydantic schemas for analytics
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── deps.py             # Dependencies (DB session, etc.)
│   │   │   └── v1/
│   │   │       ├── __init__.py
│   │   │       ├── leads.py        # Lead endpoints
│   │   │       ├── interactions.py # Interaction endpoints
│   │   │       └── analytics.py    # Analytics endpoints
│   │   ├── crud/
│   │   │   ├── __init__.py
│   │   │   ├── lead.py             # CRUD operations for leads
│   │   │   └── interaction.py      # CRUD operations for interactions
│   │   └── utils/
│   │       ├── __init__.py
│   │       └── analytics.py        # Analytics calculation utilities
│   ├── alembic/
│   │   ├── versions/               # Migration files
│   │   └── env.py
│   ├── alembic.ini
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── LoadingSpinner.tsx
│   │   │   ├── leads/
│   │   │   │   ├── LeadList.tsx
│   │   │   │   ├── LeadCard.tsx
│   │   │   │   ├── LeadForm.tsx
│   │   │   │   └── LeadDetail.tsx
│   │   │   ├── pipeline/
│   │   │   │   ├── PipelineBoard.tsx
│   │   │   │   ├── PipelineColumn.tsx
│   │   │   │   └── LeadCard.tsx
│   │   │   ├── interactions/
│   │   │   │   ├── InteractionList.tsx
│   │   │   │   ├── InteractionForm.tsx
│   │   │   │   └── InteractionCard.tsx
│   │   │   └── dashboard/
│   │   │       ├── Dashboard.tsx
│   │   │       ├── MetricsCard.tsx
│   │   │       ├── PipelineChart.tsx
│   │   │       ├── ConversionChart.tsx
│   │   │       └── RevenueChart.tsx
│   │   ├── services/
│   │   │   ├── api.ts              # Axios configuration
│   │   │   ├── leadService.ts      # Lead API calls
│   │   │   ├── interactionService.ts
│   │   │   └── analyticsService.ts
│   │   ├── types/
│   │   │   ├── lead.ts
│   │   │   ├── interaction.ts
│   │   │   └── analytics.ts
│   │   ├── hooks/
│   │   │   ├── useLeads.ts
│   │   │   ├── useInteractions.ts
│   │   │   └── useAnalytics.ts
│   │   ├── utils/
│   │   │   ├── formatters.ts
│   │   │   └── validators.ts
│   │   ├── App.tsx
│   │   ├── index.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── docker-compose.yml              # PostgreSQL + backend + frontend
├── .gitignore
└── README.md
```

---

## 2. Database Schema

### Tables and Relationships

```mermaid
erDiagram
    LEADS ||--o{ INTERACTIONS : has
    
    LEADS {
        uuid id PK
        string first_name
        string last_name
        string email
        string phone
        string company
        string title
        string stage
        decimal lead_value
        integer probability
        text notes
        timestamp created_at
        timestamp updated_at
    }
    
    INTERACTIONS {
        uuid id PK
        uuid lead_id FK
        string interaction_type
        text description
        timestamp interaction_date
        timestamp created_at
    }
```

### Table Details

#### `leads` Table
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| first_name | VARCHAR(100) | NOT NULL | Lead's first name |
| last_name | VARCHAR(100) | NOT NULL | Lead's last name |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Contact email |
| phone | VARCHAR(20) | | Contact phone |
| company | VARCHAR(200) | | Company name |
| title | VARCHAR(100) | | Job title |
| stage | VARCHAR(50) | NOT NULL, DEFAULT 'New' | Pipeline stage |
| lead_value | DECIMAL(12,2) | DEFAULT 0 | Potential deal value |
| probability | INTEGER | DEFAULT 0, CHECK (0-100) | Win probability % |
| notes | TEXT | | General notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**Stage Values:** 'New', 'Contacted', 'Qualified', 'Proposal', 'Closed'

#### `interactions` Table
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| lead_id | UUID | FOREIGN KEY, NOT NULL | Reference to leads.id |
| interaction_type | VARCHAR(50) | NOT NULL | Type of interaction |
| description | TEXT | NOT NULL | Interaction details |
| interaction_date | TIMESTAMP | NOT NULL | When interaction occurred |
| created_at | TIMESTAMP | DEFAULT NOW() | Record creation time |

**Interaction Types:** 'Call', 'Email', 'Meeting', 'Note', 'Other'

### Indexes
- `leads.email` - Unique index for fast email lookups
- `leads.stage` - Index for filtering by pipeline stage
- `interactions.lead_id` - Index for fast lead interaction queries
- `interactions.interaction_date` - Index for chronological queries

---

## 3. API Endpoints

### Base URL: `/api/v1`

### Lead Endpoints

#### `GET /leads`
Get all leads with optional filtering and sorting
- **Query Parameters:**
  - `stage` (optional): Filter by pipeline stage
  - `sort_by` (optional): Sort field (created_at, lead_value, probability)
  - `order` (optional): asc or desc
  - `skip` (optional): Pagination offset (default: 0)
  - `limit` (optional): Results per page (default: 100)
- **Response:** `200 OK`
```json
{
  "total": 45,
  "leads": [
    {
      "id": "uuid",
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com",
      "phone": "+1-555-0123",
      "company": "Acme Corp",
      "title": "CFO",
      "stage": "Qualified",
      "lead_value": 50000.00,
      "probability": 75,
      "notes": "Interested in premium package",
      "created_at": "2026-06-01T10:00:00Z",
      "updated_at": "2026-06-10T15:30:00Z"
    }
  ]
}
```

#### `POST /leads`
Create a new lead
- **Request Body:**
```json
{
  "first_name": "Jane",
  "last_name": "Smith",
  "email": "jane.smith@example.com",
  "phone": "+1-555-0124",
  "company": "Tech Solutions",
  "title": "VP Sales",
  "stage": "New",
  "lead_value": 75000.00,
  "probability": 25,
  "notes": "Referral from existing client"
}
```
- **Response:** `201 Created`

#### `GET /leads/{lead_id}`
Get a specific lead by ID
- **Response:** `200 OK` (same structure as lead object above)

#### `PUT /leads/{lead_id}`
Update an existing lead
- **Request Body:** Same as POST (all fields optional)
- **Response:** `200 OK`

#### `DELETE /leads/{lead_id}`
Delete a lead
- **Response:** `204 No Content`

#### `PATCH /leads/{lead_id}/stage`
Update only the pipeline stage
- **Request Body:**
```json
{
  "stage": "Proposal"
}
```
- **Response:** `200 OK`

### Interaction Endpoints

#### `GET /leads/{lead_id}/interactions`
Get all interactions for a specific lead
- **Query Parameters:**
  - `skip` (optional): Pagination offset
  - `limit` (optional): Results per page
- **Response:** `200 OK`
```json
{
  "total": 5,
  "interactions": [
    {
      "id": "uuid",
      "lead_id": "uuid",
      "interaction_type": "Call",
      "description": "Initial discovery call, discussed needs",
      "interaction_date": "2026-06-05T14:00:00Z",
      "created_at": "2026-06-05T14:30:00Z"
    }
  ]
}
```

#### `POST /leads/{lead_id}/interactions`
Create a new interaction for a lead
- **Request Body:**
```json
{
  "interaction_type": "Meeting",
  "description": "Product demo and Q&A session",
  "interaction_date": "2026-06-10T10:00:00Z"
}
```
- **Response:** `201 Created`

#### `GET /interactions/{interaction_id}`
Get a specific interaction
- **Response:** `200 OK`

#### `PUT /interactions/{interaction_id}`
Update an interaction
- **Request Body:** Same as POST
- **Response:** `200 OK`

#### `DELETE /interactions/{interaction_id}`
Delete an interaction
- **Response:** `204 No Content`

### Analytics Endpoints

#### `GET /analytics/dashboard`
Get dashboard metrics and statistics
- **Response:** `200 OK`
```json
{
  "total_leads": 45,
  "total_value": 2250000.00,
  "weighted_value": 1125000.00,
  "average_deal_size": 50000.00,
  "pipeline_by_stage": {
    "New": {"count": 10, "value": 500000.00},
    "Contacted": {"count": 8, "value": 400000.00},
    "Qualified": {"count": 12, "value": 600000.00},
    "Proposal": {"count": 10, "value": 500000.00},
    "Closed": {"count": 5, "value": 250000.00}
  },
  "conversion_rates": {
    "New_to_Contacted": 80.0,
    "Contacted_to_Qualified": 75.0,
    "Qualified_to_Proposal": 70.0,
    "Proposal_to_Closed": 50.0
  },
  "recent_activity": [
    {
      "lead_name": "John Doe",
      "action": "Stage changed to Proposal",
      "timestamp": "2026-06-10T15:30:00Z"
    }
  ]
}
```

#### `GET /analytics/revenue-forecast`
Get revenue forecast based on probability
- **Query Parameters:**
  - `period` (optional): forecast period (30, 60, 90 days)
- **Response:** `200 OK`
```json
{
  "period_days": 90,
  "total_pipeline_value": 2000000.00,
  "weighted_forecast": 1000000.00,
  "by_stage": {
    "Qualified": 300000.00,
    "Proposal": 500000.00,
    "Closed": 200000.00
  }
}
```

#### `GET /analytics/trends`
Get historical trends data
- **Query Parameters:**
  - `period` (optional): days, weeks, months
  - `range` (optional): number of periods (default: 12)
- **Response:** `200 OK`
```json
{
  "period": "months",
  "data": [
    {
      "period": "2026-01",
      "leads_created": 8,
      "leads_closed": 2,
      "revenue": 100000.00
    }
  ]
}
```

---

## 4. Technology Stack Recommendations

### Backend Stack

**Core Framework:**
- **FastAPI 0.110+** - Modern, fast Python web framework with automatic API documentation
- **Python 3.11+** - Latest stable Python version

**Database & ORM:**
- **PostgreSQL 15+** - Robust relational database
- **SQLAlchemy 2.0+** - Python SQL toolkit and ORM
- **Alembic** - Database migration tool
- **asyncpg** - Async PostgreSQL driver for better performance

**Additional Libraries:**
```txt
fastapi==0.110.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
alembic==1.13.1
asyncpg==0.29.0
pydantic==2.6.0
pydantic-settings==2.1.0
python-dotenv==1.0.0
psycopg2-binary==2.9.9
```

### Frontend Stack

**Core Framework:**
- **React 18+** - UI library
- **TypeScript 5+** - Type safety
- **Vite** - Fast build tool and dev server

**UI & Styling:**
- **Tailwind CSS** - Utility-first CSS framework
- **Headless UI** - Unstyled, accessible UI components
- **Heroicons** - Beautiful hand-crafted SVG icons

**Data Visualization:**
- **Recharts** - Composable charting library built on React components
- Alternative: **Chart.js with react-chartjs-2**

**State Management & Data Fetching:**
- **TanStack Query (React Query)** - Powerful data synchronization
- **Zustand** - Lightweight state management (if needed)

**Form Handling:**
- **React Hook Form** - Performant form validation
- **Zod** - TypeScript-first schema validation

**HTTP Client:**
- **Axios** - Promise-based HTTP client

**Drag & Drop (for Pipeline Board):**
- **@dnd-kit** - Modern drag and drop toolkit

**Additional Libraries:**
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "axios": "^1.6.7",
    "@tanstack/react-query": "^5.20.0",
    "react-hook-form": "^7.50.0",
    "zod": "^3.22.4",
    "recharts": "^2.12.0",
    "@dnd-kit/core": "^6.1.0",
    "@dnd-kit/sortable": "^8.0.0",
    "@headlessui/react": "^1.7.18",
    "@heroicons/react": "^2.1.1",
    "date-fns": "^3.3.1",
    "clsx": "^2.1.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.55",
    "@types/react-dom": "^18.2.19",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.3.3",
    "vite": "^5.1.0",
    "tailwindcss": "^3.4.1",
    "autoprefixer": "^10.4.17",
    "postcss": "^8.4.35"
  }
}
```

### Development Tools

**Backend:**
- **pytest** - Testing framework
- **black** - Code formatter
- **flake8** - Linting
- **mypy** - Static type checking

**Frontend:**
- **ESLint** - JavaScript/TypeScript linting
- **Prettier** - Code formatting
- **Vitest** - Unit testing

**DevOps:**
- **Docker & Docker Compose** - Containerization
- **GitHub Actions** - CI/CD (optional)

---

## 5. Key Features Implementation Notes

### Pipeline Board (Kanban View)
- Use `@dnd-kit` for drag-and-drop functionality
- Each column represents a pipeline stage
- Cards show lead name, company, value, and probability
- Drag cards between columns to update stage
- Real-time updates via API calls

### Analytics Dashboard
- **Metrics Cards:** Total leads, pipeline value, weighted value, avg deal size
- **Pipeline Distribution Chart:** Bar chart showing leads and value by stage
- **Conversion Funnel:** Visualization of conversion rates between stages
- **Revenue Forecast:** Line chart showing projected revenue over time
- **Recent Activity Feed:** Timeline of recent lead updates and interactions

### Interaction Tracking
- Timeline view of all interactions for a lead
- Quick-add interaction form
- Filter by interaction type
- Chronological sorting (newest first)

### Lead Detail View
- Comprehensive lead information
- Inline editing capabilities
- Interaction history
- Quick actions (call, email, move stage)
- Notes section with rich text support (optional)

---

## 6. Development Workflow

### Phase 1: Backend Foundation
1. Set up FastAPI project structure
2. Configure PostgreSQL connection
3. Create SQLAlchemy models
4. Set up Alembic migrations
5. Implement CRUD operations
6. Build API endpoints
7. Add input validation with Pydantic
8. Test endpoints with FastAPI's automatic docs

### Phase 2: Frontend Foundation
1. Initialize React + TypeScript + Vite project
2. Set up Tailwind CSS
3. Configure React Router
4. Set up Axios and React Query
5. Create type definitions
6. Build basic layout components

### Phase 3: Core Features
1. Implement lead list and detail views
2. Build lead creation and editing forms
3. Create pipeline board with drag-and-drop
4. Implement interaction tracking
5. Connect frontend to backend APIs

### Phase 4: Analytics & Polish
1. Build analytics calculations in backend
2. Create dashboard with charts
3. Add loading states and error handling
4. Implement form validation
5. Polish UI/UX
6. Add responsive design

### Phase 5: Testing & Documentation
1. Write backend tests
2. Write frontend component tests
3. End-to-end testing
4. Create comprehensive README
5. Document API endpoints
6. Add deployment instructions

---

## 7. Environment Configuration

### Backend `.env`
```env
DATABASE_URL=postgresql://user:password@localhost:5432/sales_leads
SECRET_KEY=your-secret-key-here
DEBUG=True
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Frontend `.env`
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

---

## 8. Docker Compose Setup

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: salesuser
      POSTGRES_PASSWORD: salespass
      POSTGRES_DB: sales_leads
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://salesuser:salespass@postgres:5432/sales_leads
    depends_on:
      - postgres
    volumes:
      - ./backend:/app

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    environment:
      VITE_API_BASE_URL: http://localhost:8000/api/v1
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  postgres_data:
```

---

## 9. Success Metrics

- All CRUD operations working for leads and interactions
- Pipeline board with functional drag-and-drop
- Dashboard displaying accurate analytics
- Responsive design working on desktop and tablet
- API response times under 200ms for most endpoints
- Clean, maintainable code structure
- Comprehensive documentation

---

## Next Steps

Once this plan is approved, we can proceed to implementation using Code mode. The implementation will follow the phases outlined above, starting with the backend foundation and progressing through to the complete application.