# Sales Lead Tracker API Documentation

## Overview
This API provides endpoints for managing sales leads, tracking interactions, and viewing pipeline statistics.

**Base URL:** `http://localhost:8000`
**API Documentation:** `http://localhost:8000/docs` (Swagger UI)
**Alternative Docs:** `http://localhost:8000/redoc` (ReDoc)

## Authentication
Currently, no authentication is required. This can be added in future versions.

## Endpoints

### 1. GET /api/leads
**Description:** List all leads with optional filtering by stage

**Query Parameters:**
- `stage` (optional): Filter by stage (New, Contacted, Qualified, Proposal, Closed)
- `skip` (optional, default: 0): Number of records to skip for pagination
- `limit` (optional, default: 100): Maximum number of records to return

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "company_name": "Acme Corp",
    "contact_name": "John Doe",
    "email": "john@acme.com",
    "phone": "+1234567890",
    "stage": "Qualified",
    "value": 50000.0,
    "probability": 75,
    "created_at": "2024-01-15T10:30:00",
    "updated_at": "2024-01-20T14:45:00"
  }
]
```

**Example:**
```bash
curl http://localhost:8000/api/leads?stage=Qualified
```

---

### 2. POST /api/leads
**Description:** Create a new lead

**Request Body:**
```json
{
  "company_name": "Acme Corp",
  "contact_name": "John Doe",
  "email": "john@acme.com",
  "phone": "+1234567890",
  "stage": "New",
  "value": 50000.0,
  "probability": 50
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "company_name": "Acme Corp",
  "contact_name": "John Doe",
  "email": "john@acme.com",
  "phone": "+1234567890",
  "stage": "New",
  "value": 50000.0,
  "probability": 50,
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-15T10:30:00"
}
```

**Error Responses:**
- `400 Bad Request`: Email already registered or validation error

**Example:**
```bash
curl -X POST http://localhost:8000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"company_name":"Acme Corp","contact_name":"John Doe","email":"john@acme.com","stage":"New","value":50000,"probability":50}'
```

---

### 3. PUT /api/leads/{id}
**Description:** Update an existing lead

**Path Parameters:**
- `id` (required): Lead ID

**Request Body:** (all fields optional)
```json
{
  "company_name": "Acme Corporation",
  "stage": "Qualified",
  "value": 75000.0,
  "probability": 80
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "company_name": "Acme Corporation",
  "contact_name": "John Doe",
  "email": "john@acme.com",
  "phone": "+1234567890",
  "stage": "Qualified",
  "value": 75000.0,
  "probability": 80,
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-20T14:45:00"
}
```

**Error Responses:**
- `404 Not Found`: Lead not found

**Example:**
```bash
curl -X PUT http://localhost:8000/api/leads/1 \
  -H "Content-Type: application/json" \
  -d '{"stage":"Qualified","probability":80}'
```

---

### 4. DELETE /api/leads/{id}
**Description:** Delete a lead

**Path Parameters:**
- `id` (required): Lead ID

**Response:** `204 No Content`

**Error Responses:**
- `404 Not Found`: Lead not found

**Example:**
```bash
curl -X DELETE http://localhost:8000/api/leads/1
```

---

### 5. GET /api/leads/{id}/interactions
**Description:** Get all interactions for a specific lead

**Path Parameters:**
- `id` (required): Lead ID

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "lead_id": 1,
    "interaction_type": "Call",
    "notes": "Initial discovery call. Discussed requirements.",
    "created_at": "2024-01-15T11:00:00"
  },
  {
    "id": 2,
    "lead_id": 1,
    "interaction_type": "Email",
    "notes": "Sent proposal document.",
    "created_at": "2024-01-16T09:30:00"
  }
]
```

**Error Responses:**
- `404 Not Found`: Lead not found

**Example:**
```bash
curl http://localhost:8000/api/leads/1/interactions
```

---

### 6. POST /api/leads/{id}/interactions
**Description:** Add a new interaction to a lead

**Path Parameters:**
- `id` (required): Lead ID

**Request Body:**
```json
{
  "interaction_type": "Meeting",
  "notes": "Product demo scheduled for next week."
}
```

**Interaction Types:**
- `Call`
- `Email`
- `Meeting`
- `Note`
- `Other`

**Response:** `201 Created`
```json
{
  "id": 3,
  "lead_id": 1,
  "interaction_type": "Meeting",
  "notes": "Product demo scheduled for next week.",
  "created_at": "2024-01-17T14:00:00"
}
```

**Error Responses:**
- `404 Not Found`: Lead not found
- `400 Bad Request`: Validation error

**Example:**
```bash
curl -X POST http://localhost:8000/api/leads/1/interactions \
  -H "Content-Type: application/json" \
  -d '{"interaction_type":"Meeting","notes":"Product demo scheduled for next week."}'
```

---

### 7. GET /api/stats
**Description:** Get pipeline statistics including count by stage and total value

**Response:** `200 OK`
```json
{
  "total_leads": 25,
  "total_value": 1250000.0,
  "weighted_value": 625000.0,
  "average_deal_size": 50000.0,
  "pipeline_by_stage": {
    "New": {
      "count": 5,
      "value": 150000.0
    },
    "Contacted": {
      "count": 8,
      "value": 300000.0
    },
    "Qualified": {
      "count": 7,
      "value": 450000.0
    },
    "Proposal": {
      "count": 3,
      "value": 250000.0
    },
    "Closed": {
      "count": 2,
      "value": 100000.0
    }
  }
}
```

**Error Responses:**
- `500 Internal Server Error`: Error calculating statistics

**Example:**
```bash
curl http://localhost:8000/api/stats
```

---

## Data Models

### Lead
```typescript
{
  id: number;                    // Auto-generated
  company_name: string;          // Required, 1-200 chars
  contact_name: string;          // Required, 1-200 chars
  email: string;                 // Required, valid email, unique
  phone?: string;                // Optional
  stage: StageEnum;              // Default: "New"
  value: number;                 // Default: 0.0, >= 0
  probability: number;           // Default: 0, 0-100
  created_at: datetime;          // Auto-generated
  updated_at: datetime;          // Auto-updated
}
```

### Interaction
```typescript
{
  id: number;                    // Auto-generated
  lead_id: number;               // Required, foreign key
  interaction_type: InteractionTypeEnum; // Required
  notes: string;                 // Required, 1-1000 chars
  created_at: datetime;          // Auto-generated
}
```

### Stage Enum
- `New`
- `Contacted`
- `Qualified`
- `Proposal`
- `Closed`

### Interaction Type Enum
- `Call`
- `Email`
- `Meeting`
- `Note`
- `Other`

---

## Error Handling

All endpoints return appropriate HTTP status codes and error messages:

### Common Error Responses

**400 Bad Request**
```json
{
  "detail": "Email already registered"
}
```

**404 Not Found**
```json
{
  "detail": "Lead not found"
}
```

**422 Unprocessable Entity** (Validation Error)
```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "value is not a valid email address",
      "type": "value_error.email"
    }
  ]
}
```

**500 Internal Server Error**
```json
{
  "detail": "Error calculating statistics: <error message>"
}
```

---

## Running the API

### Development
```bash
cd backend
python3 -m pip install -r requirements.txt
python3 main.py
```

The API will be available at `http://localhost:8000`

### Production
```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

---

## Interactive Documentation

FastAPI automatically generates interactive API documentation:

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

These interfaces allow you to:
- View all endpoints and their parameters
- Test API calls directly from the browser
- See request/response schemas
- Download OpenAPI specification

---

## Features

✅ **Pydantic Models:** All request/response data is validated using Pydantic models
✅ **Error Handling:** Comprehensive error handling with appropriate HTTP status codes
✅ **Automatic Documentation:** OpenAPI/Swagger documentation generated automatically
✅ **CORS Support:** Configured for frontend integration
✅ **Database Integration:** SQLAlchemy ORM with SQLite (easily switchable to PostgreSQL)
✅ **Type Safety:** Full type hints throughout the codebase
✅ **Validation:** Email validation, field constraints, and enum validation
✅ **Relationships:** Proper foreign key relationships between leads and interactions

---

## Next Steps

Potential enhancements:
- Add authentication and authorization
- Implement pagination metadata
- Add search functionality
- Include filtering by date ranges
- Add bulk operations
- Implement webhooks for events
- Add rate limiting
- Include audit logging