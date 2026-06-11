# Quick Start Guide - Sales Lead Tracker

## Current Status
✅ **Backend is running** on http://localhost:8000
❌ **Frontend needs Node.js to run**

## Install Node.js (Required for Frontend)

### Option 1: Using Homebrew (Recommended for macOS)

1. **Install Homebrew** (if not already installed):
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

2. **Install Node.js**:
```bash
brew install node
```

3. **Verify installation**:
```bash
node --version
npm --version
```

### Option 2: Download from Official Website

1. Visit https://nodejs.org/
2. Download the **LTS (Long Term Support)** version for macOS
3. Run the installer and follow the prompts
4. Restart your terminal
5. Verify installation:
```bash
node --version
npm --version
```

## Start the Frontend (After Installing Node.js)

### Step 1: Open a NEW terminal window

### Step 2: Navigate to the frontend directory
```bash
cd /Users/nainamiddela/Documents/Projects/Sales-lead-tracker/frontend
```

### Step 3: Install dependencies (first time only)
```bash
npm install
```

This will install:
- React
- Vite
- Tailwind CSS
- Axios
- All other dependencies

**Note:** This may take 2-3 minutes the first time.

### Step 4: Start the development server
```bash
npm run dev
```

You should see output like:
```
  VITE v5.3.1  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### Step 5: Open your browser
Navigate to: **http://localhost:3000**

## Troubleshooting

### Issue: "npm: command not found"
**Solution:** Node.js is not installed or not in your PATH. Follow the installation steps above.

### Issue: Port 3000 is already in use
**Solution:** Vite will automatically suggest an alternative port (like 3001). Use that instead.

### Issue: "Cannot find module" errors
**Solution:** Delete `node_modules` and reinstall:
```bash
cd frontend
rm -rf node_modules
npm install
```

### Issue: Backend connection errors in browser
**Solution:** Make sure the backend is running on http://localhost:8000
Check by visiting: http://localhost:8000/docs

## What You'll See

Once both servers are running, you'll have:

1. **Backend API** at http://localhost:8000
   - API documentation at http://localhost:8000/docs
   
2. **Frontend Application** at http://localhost:3000
   - Dashboard with statistics
   - Pipeline board with drag-and-drop
   - Lead management forms
   - Interaction tracking

## Running Both Servers

You need **TWO terminal windows**:

**Terminal 1 - Backend (Already Running):**
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload
```

**Terminal 2 - Frontend (Start After Installing Node.js):**
```bash
cd frontend
npm run dev
```

## Next Steps After Installation

1. ✅ Install Node.js using one of the methods above
2. ✅ Open a new terminal window
3. ✅ Run `cd frontend && npm install`
4. ✅ Run `npm run dev`
5. ✅ Open http://localhost:3000 in your browser
6. 🎉 Start managing your sales leads!

## Alternative: Use the Backend API Directly

If you want to test the backend without the frontend, you can:

1. Visit http://localhost:8000/docs
2. Use the interactive API documentation
3. Test all endpoints directly from the browser

This is useful for:
- Testing the API
- Understanding the data structure
- Creating sample data
- Debugging issues