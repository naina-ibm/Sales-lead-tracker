# Sales Lead Tracker - Backend API

FastAPI backend for the Sales Lead Tracker application.

## Features

- RESTful API for managing sales leads
- Track interactions with leads
- Analytics and dashboard metrics
- SQLite database (easily switchable to PostgreSQL)
- CORS enabled for frontend integration

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Run the Application

```bash
python main.py
```

The API will be available at `http://localhost:8000`

### 3. Access API Documentation

FastAPI provides automatic interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Leads

- `GET /api/leads` - Get all leads (with optional stage filter)
- `POST /api/leads` - Create a new lead
- `GET /api/leads/{lead_id}` - Get a specific lead with interactions
- `PUT /api/leads/{lead_id}` - Update a lead
- `DELETE /api/leads/{lead_id}` - Delete a lead

### Interactions

- `POST /api/leads/{lead_id}/interactions` - Create an interaction for a lead
- `GET /api/leads/{lead_id}/interactions` - Get all interactions for a lead

### Analytics

- `GET /api/analytics/summary` - Get dashboard analytics summary

## Database

The application uses SQLite by default (`sales_leads.db`). The database is automatically created when you first run the application.

### Models

**Lead Model:**
- id (Integer, Primary Key)
- company_name (String)
- contact_name (String)
- email (String, Unique)
- phone (String, Optional)
- stage (Enum: New, Contacted, Qualified, Proposal, Closed)
- value (Float - estimated deal value)
- probability (Integer - win probability 0-100%)
- created_at (DateTime)
- updated_at (DateTime)

**Interaction Model:**
- id (Integer, Primary Key)
- lead_id (Foreign Key to Lead)
- interaction_type (Enum: Call, Email, Meeting, Note, Other)
- notes (String)
- created_at (DateTime)

## Example Usage

### Create a Lead

```bash
curl -X POST "http://localhost:8000/api/leads" \
  -H "Content-Type: application/json" \
  -d '{
    "company_name": "Acme Corp",
    "contact_name": "John Doe",
    "email": "john@acme.com",
    "phone": "+1-555-0123",
    "stage": "New",
    "value": 50000,
    "probability": 25
  }'
```

### Get All Leads

```bash
curl "http://localhost:8000/api/leads"
```

### Filter Leads by Stage

```bash
curl "http://localhost:8000/api/leads?stage=Qualified"
```

### Add an Interaction

```bash
curl -X POST "http://localhost:8000/api/leads/1/interactions" \
  -H "Content-Type: application/json" \
  -d '{
    "interaction_type": "Call",
    "notes": "Initial discovery call - discussed their needs"
  }'
```

### Get Analytics Summary

```bash
curl "http://localhost:8000/api/analytics/summary"
```

## Development

### Project Structure

```
backend/
├── main.py           # FastAPI application and endpoints
├── models.py         # SQLAlchemy database models
├── database.py       # Database configuration
├── requirements.txt  # Python dependencies
└── README.md        # This file
```

### Switching to PostgreSQL

To use PostgreSQL instead of SQLite:

1. Install PostgreSQL driver:
```bash
pip install psycopg2-binary
```

2. Update `database.py`:
```python
SQLALCHEMY_DATABASE_URL = "postgresql://user:password@localhost/sales_leads"
```

3. Remove the `connect_args` parameter from `create_engine()` (only needed for SQLite)

## Testing

You can test the API using:
- The built-in Swagger UI at `/docs`
- curl commands (examples above)
- Postman or similar API testing tools
- Your frontend application

## Notes

- The database file `sales_leads.db` will be created in the backend directory
- CORS is configured to allow requests from `http://localhost:3000` and `http://localhost:5173`
- All timestamps are stored in UTC
- Email addresses must be unique across all leads