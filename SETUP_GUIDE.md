# Sales Lead Tracker - Complete Setup Guide

This guide will help you set up and run the Sales Lead Tracker application.

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Python 3.8+** (Python 3.14 is installed on your system)
2. **Node.js 16+** and npm (Required for frontend)
3. **Git** (for version control)

## Project Structure

```
Sales-lead-tracker/
├── backend/                 # FastAPI backend
│   ├── main.py             # Main application file
│   ├── models.py           # Database models
│   ├── database.py         # Database configuration
│   ├── requirements.txt    # Python dependencies
│   └── venv/              # Python virtual environment
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   └── main.jsx       # Entry point
│   ├── package.json       # Node dependencies
│   └── vite.config.js     # Vite configuration
└── SETUP_GUIDE.md         # This file
```

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create Virtual Environment
```bash
python3 -m venv venv
```

### 3. Activate Virtual Environment

**macOS/Linux:**
```bash
source venv/bin/activate
```

**Windows:**
```bash
venv\Scripts\activate
```

### 4. Install Dependencies

If you encounter issues with Python 3.14 and pydantic-core, use:
```bash
PYO3_USE_ABI3_FORWARD_COMPATIBILITY=1 pip install -r requirements.txt
```

Or simply:
```bash
pip install fastapi uvicorn[standard] sqlalchemy python-dotenv email-validator pydantic-settings
```

### 5. Run the Backend Server
```bash
uvicorn main:app --reload
```

The backend will be available at:
- API: http://localhost:8000
- Interactive API docs: http://localhost:8000/docs
- Alternative docs: http://localhost:8000/redoc

## Frontend Setup

### 1. Install Node.js

If Node.js is not installed, download and install it from:
- **Official website**: https://nodejs.org/
- **macOS (using Homebrew)**: `brew install node`
- **Windows**: Download installer from nodejs.org

Verify installation:
```bash
node --version
npm --version
```

### 2. Navigate to Frontend Directory
```bash
cd frontend
```

### 3. Install Dependencies
```bash
npm install
```

This will install:
- React 18
- Vite (build tool)
- Tailwind CSS (styling)
- Axios (API calls)
- All other required dependencies

### 4. Run the Frontend Development Server
```bash
npm run dev
```

The frontend will be available at: http://localhost:3000

## Running the Complete Application

### Option 1: Two Terminal Windows

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
uvicorn main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Option 2: Using Background Processes (macOS/Linux)

```bash
# Start backend in background
cd backend && source venv/bin/activate && uvicorn main:app --reload &

# Start frontend
cd frontend && npm run dev
```

## Using the Application

### 1. Access the Application
Open your browser and navigate to http://localhost:3000

### 2. Dashboard Features

**Statistics Cards:**
- Total Leads: Number of all leads in the system
- Total Value: Sum of all estimated deal values
- Weighted Value: Value adjusted by probability
- Conversion Rate: Percentage of won deals

**Pipeline Board:**
- Drag and drop leads between stages
- Click on any lead card to view details
- Visual representation of your sales pipeline

**Lead Management:**
- Click "+ New Lead" to create a lead
- Fill in company name, contact info, value, and probability
- Edit or delete leads from the list view

**Interaction Tracking:**
- Click on any lead to view details
- Add interactions (calls, emails, meetings, notes)
- View complete interaction history

### 3. Views

**Pipeline View (Default):**
- Kanban-style board with 6 stages
- Drag and drop functionality
- Visual cards with key information

**List View:**
- Table format showing all leads
- Quick actions (View, Edit, Delete)
- Sortable columns

## API Endpoints

The backend provides the following REST API endpoints:

### Leads
- `GET /api/leads` - Get all leads
- `POST /api/leads` - Create a new lead
- `GET /api/leads/{id}` - Get a specific lead
- `PUT /api/leads/{id}` - Update a lead
- `DELETE /api/leads/{id}` - Delete a lead
- `GET /api/leads/stage/{stage}` - Get leads by stage

### Interactions
- `GET /api/leads/{lead_id}/interactions` - Get lead interactions
- `POST /api/leads/{lead_id}/interactions` - Add interaction

### Statistics
- `GET /api/stats` - Get dashboard statistics

## Troubleshooting

### Backend Issues

**Problem: Python package installation fails**
- Solution: Use the forward compatibility flag:
  ```bash
  PYO3_USE_ABI3_FORWARD_COMPATIBILITY=1 pip install -r requirements.txt
  ```

**Problem: Port 8000 already in use**
- Solution: Change the port in the uvicorn command:
  ```bash
  uvicorn main:app --reload --port 8001
  ```
  Then update the API_BASE_URL in `frontend/src/services/api.js`

**Problem: Database errors**
- Solution: Delete `sales_leads.db` and restart the server to recreate it

### Frontend Issues

**Problem: npm not found**
- Solution: Install Node.js from https://nodejs.org/

**Problem: Port 3000 already in use**
- Solution: Vite will automatically suggest an alternative port

**Problem: API connection errors**
- Solution: Ensure the backend is running on http://localhost:8000
- Check the API_BASE_URL in `frontend/src/services/api.js`

**Problem: CORS errors**
- Solution: The backend is configured to allow all origins in development
- If issues persist, check the CORS middleware in `backend/main.py`

## Development Tips

### Backend Development
- The server auto-reloads on file changes (--reload flag)
- Check API documentation at http://localhost:8000/docs
- Database file: `backend/sales_leads.db` (SQLite)

### Frontend Development
- Vite provides hot module replacement (HMR)
- Changes appear instantly in the browser
- Use browser DevTools for debugging
- React DevTools extension recommended

## Production Deployment

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

The build output will be in `frontend/dist/`

## Technology Stack

### Backend
- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: SQL toolkit and ORM
- **Pydantic**: Data validation
- **SQLite**: Database (easily replaceable with PostgreSQL/MySQL)
- **Uvicorn**: ASGI server

### Frontend
- **React 18**: UI library
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client

## Support

For issues or questions:
1. Check the API documentation at http://localhost:8000/docs
2. Review the frontend README at `frontend/README.md`
3. Review the backend README at `backend/README.md`

## Next Steps

1. ✅ Backend is running
2. Install Node.js if not already installed
3. Install frontend dependencies: `cd frontend && npm install`
4. Start frontend: `npm run dev`
5. Access the application at http://localhost:3000
6. Start managing your sales leads!