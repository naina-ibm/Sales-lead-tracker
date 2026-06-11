# Sales Lead Tracker - Frontend

React frontend application for the Sales Lead Tracker built with Vite and Tailwind CSS.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. Install Node.js from https://nodejs.org/ if you haven't already

2. Install dependencies:
```bash
npm install
```

## Running the Application

1. Make sure the backend server is running on http://localhost:8000

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to http://localhost:3000

## Features

- **Dashboard**: View key statistics including total leads, total value, weighted value, and conversion rate
- **Pipeline Board**: Visual kanban-style board showing leads organized by stage
  - Drag and drop leads between stages
  - Click on any lead card to view details
- **Lead Management**: 
  - Create new leads with comprehensive information
  - Edit existing leads
  - Delete leads
  - View detailed lead information
- **Interaction History**: Track all interactions with leads (calls, emails, meetings, notes)
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **List View**: Alternative table view for leads with quick actions

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── App.jsx              # Main application component
│   │   ├── LeadForm.jsx         # Lead creation/editing form
│   │   ├── PipelineBoard.jsx    # Kanban-style pipeline visualization
│   │   ├── LeadDetails.jsx      # Lead details modal with interactions
│   │   └── StatsCard.jsx        # Statistics card component
│   ├── services/
│   │   └── api.js               # API service for backend communication
│   ├── index.css                # Global styles with Tailwind
│   └── main.jsx                 # Application entry point
├── index.html                   # HTML template
├── package.json                 # Dependencies and scripts
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
└── postcss.config.js           # PostCSS configuration
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Technologies Used

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls

## API Integration

The frontend communicates with the backend API running on http://localhost:8000. The API endpoints are:

- `GET /api/leads` - Get all leads
- `POST /api/leads` - Create a new lead
- `GET /api/leads/{id}` - Get a specific lead
- `PUT /api/leads/{id}` - Update a lead
- `DELETE /api/leads/{id}` - Delete a lead
- `GET /api/leads/{id}/interactions` - Get lead interactions
- `POST /api/leads/{id}/interactions` - Add interaction to lead
- `GET /api/stats` - Get dashboard statistics

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)