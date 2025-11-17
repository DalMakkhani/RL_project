# 🚀 Quick Start Guide

## Step-by-Step Instructions to Run Locally

### Prerequisites Check
- [ ] Python 3.9+ installed
- [ ] Node.js 18+ installed
- [ ] 2-3 GB free disk space

### Option A: Automated Setup (Recommended)

1. **Run the startup script:**
   ```bash
   start.bat
   ```
   This will automatically:
   - Check for trained models
   - Set up Python virtual environment
   - Install all dependencies
   - Start both backend and frontend servers

2. **First Time Only - Train Models:**
   - If you see "Trained models not found" error:
   - Open `optimzed.ipynb` in VS Code or Jupyter
   - Run all cells (Shift+Enter through each cell)
   - Wait for Step 8 to complete (creates `backend/saved_models/`)
   - Run `start.bat` again

3. **Access the Application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Option B: Manual Setup

#### 1. Train Models First
```bash
# Open optimzed.ipynb and run all cells, especially Step 8
# This creates backend/saved_models/ with trained models
```

#### 2. Setup Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
Keep this terminal open. Backend runs on http://localhost:8000

#### 3. Setup Frontend (New Terminal)
```bash
# From project root
npm install
copy .env.example .env
npm run dev
```
Frontend runs on http://localhost:5173

### Testing the Application

1. Open http://localhost:5173 in your browser
2. Click "Try the Demo" or navigate to Conversation page
3. Check the backend status indicator (should be green "Connected")
4. Type a complaint: "The street light is not working"
5. Answer the clarifying questions
6. See the final classification!

### Troubleshooting

**Backend shows "Offline":**
- Ensure backend is running: check terminal for errors
- Verify http://localhost:8000 is accessible
- Check if port 8000 is already in use

**"Model not loaded" error:**
- You must run the notebook (optimzed.ipynb) Step 8 first
- Check that `backend/saved_models/cql_model.pt` exists

**Port conflicts:**
- Backend uses port 8000
- Frontend uses port 5173
- Close other applications using these ports

**Module errors:**
- Backend: Ensure virtual environment is activated
- Frontend: Run `npm install` again

### What to Expect

The AI will:
1. Ask clarifying questions based on your initial complaint
2. Use Conservative Q-Learning to decide next action
3. Classify your issue into one of 20 categories
4. Show confidence score (typically 70-95%)
5. Minimize questions asked (usually 1-3 questions)

### Next Steps

- Explore the Dataset page to see training data
- Check API documentation at http://localhost:8000/docs
- Review README_SETUP.md for detailed information
- Modify frontend in `src/pages/Conversation.tsx`
- Customize backend in `backend/main.py`

### Need Help?

1. Check terminal logs for errors
2. Verify all dependencies installed correctly
3. Ensure Python virtual environment is activated for backend
4. Review README_SETUP.md for comprehensive guide

---

**Happy Coding! 🎉**
