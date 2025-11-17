# Conversational Clarity Engine - Complete Setup Guide

This project combines a React + TypeScript frontend with a FastAPI Python backend using Conservative Q-Learning for AI-driven conversational clarification.

## 📋 Prerequisites

- **Node.js** 18+ and npm (for frontend)
- **Python** 3.9+ (for backend)
- **Git** (optional, for version control)

## 🚀 Quick Start (Local Development)

### Step 1: Clone/Navigate to Project

```bash
cd conversational-clarity-engine-main
```

### Step 2: Setup Frontend

1. Install frontend dependencies:
```bash
npm install
```

2. Create environment file:
```bash
copy .env.example .env
```

### Step 3: Setup Backend

1. Navigate to backend directory:
```bash
cd backend
```

2. Create and activate Python virtual environment:

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Linux/Mac:**
```bash
python3 -m venv venv
source venv/bin/activate
```

3. Install Python dependencies:
```bash
pip install -r requirements.txt
```

### Step 4: Train and Export Models

1. Go back to root directory:
```bash
cd ..
```

2. Open and run the notebook `optimzed.ipynb`:
   - Open in VS Code or Jupyter Notebook
   - Run all cells from Step 1 through Step 8
   - This will train the models and export them to `backend/saved_models/`
   - **This step is crucial!** The backend needs these trained models to function.

**Important:** This step may take 10-30 minutes depending on your hardware. You can:
- Use the already trained models if Step 6-8 are already executed
- Or run the entire notebook from scratch

### Step 5: Start the Backend Server

```bash
cd backend
python main.py
```

Backend will start at: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Step 6: Start the Frontend

In a new terminal (keep backend running):

```bash
# From project root
npm run dev
```

Frontend will start at: http://localhost:5173

## 📁 Project Structure

```
conversational-clarity-engine-main/
├── backend/                      # FastAPI backend
│   ├── main.py                  # API server entry point
│   ├── models.py                # Model classes and inference
│   ├── utils.py                 # Utility functions
│   ├── requirements.txt         # Python dependencies
│   ├── README.md               # Backend documentation
│   └── saved_models/           # Trained models (created by notebook)
│       ├── cql_model.pt
│       ├── bc_model.pt
│       ├── actions.npy
│       └── ...
├── src/                         # Frontend React app
│   ├── pages/                  # Page components
│   │   ├── Conversation.tsx   # Main conversation interface
│   │   ├── Home.tsx
│   │   └── ...
│   ├── components/             # Reusable components
│   ├── lib/
│   │   ├── api.ts             # Backend API client
│   │   └── utils.ts
│   └── ...
├── optimzed.ipynb              # Model training notebook
├── RL_dataset.csv              # Training dataset
├── package.json                # Frontend dependencies
├── .env.example                # Environment variables template
└── README.md                   # This file
```

## 🎯 Using the Application

1. **Start Both Servers:** Ensure both backend (port 8000) and frontend (port 5173) are running

2. **Navigate to Conversation Page:** 
   - Go to http://localhost:5173
   - Click "Try the Demo" or navigate to /conversation

3. **Interact with the AI:**
   - Type your initial complaint (e.g., "The street light is not working")
   - Answer the clarifying questions from the AI
   - See the final classification and confidence score

## 🛠️ Development

### Frontend Development

```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

### Backend Development

```bash
# With virtual environment activated
python main.py                    # Start server
uvicorn main:app --reload        # Alternative with auto-reload
```

### API Testing

Test the backend API directly:

```bash
# Health check
curl http://localhost:8000/

# Process conversation
curl -X POST http://localhost:8000/api/conversation \
  -H "Content-Type: application/json" \
  -d '{
    "initial_complaint": "The street light is not working",
    "conversation_history": []
  }'
```

Or use the interactive API docs at http://localhost:8000/docs

## 📊 Model Information

- **Model Type:** Conservative Q-Learning (CQL) with Behavioral Cloning
- **Embedding Model:** sentence-transformers/all-MiniLM-L6-v2 (384 dimensions)
- **Dataset:** 626,635 conversation transitions from RL_dataset.csv
- **Categories:** 20 final categories (e.g., pothole_road_damage, street_light_out, etc.)
- **Clarifying Questions:** ~30+ unique questions

## 🔧 Troubleshooting

### Backend Issues

**"Model not loaded" error:**
- Ensure you've run the notebook through Step 8
- Check that `backend/saved_models/` directory exists with all model files
- Verify the file paths in `backend/models.py`

**Port 8000 already in use:**
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Change port in backend/main.py or:
uvicorn main:app --port 8001
```

**Import errors:**
- Ensure virtual environment is activated
- Reinstall dependencies: `pip install -r requirements.txt`

### Frontend Issues

**"Backend: Offline" status:**
- Ensure backend is running on port 8000
- Check VITE_API_URL in `.env` file
- Check browser console for CORS errors

**Port 5173 already in use:**
```bash
# Find and kill process
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

**Module not found errors:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Model Training Issues

**Out of memory:**
- Reduce batch_size in notebook cells
- Use smaller dataset sample for testing
- Close other applications

**CUDA errors:**
- Model works on CPU, CUDA is optional
- Install PyTorch with CUDA support if you have NVIDIA GPU
- Visit: https://pytorch.org/get-started/locally/

## 🌐 Environment Variables

Create `.env` file in project root:

```env
VITE_API_URL=http://localhost:8000
```

For production, update to your deployed backend URL.

## 📦 Deployment

### Backend Deployment (Heroku/Railway/Render)

1. Ensure `saved_models/` directory is included
2. Use Gunicorn for production:
```bash
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Frontend Deployment (Vercel/Netlify)

1. Build the frontend:
```bash
npm run build
```

2. Set environment variable `VITE_API_URL` to your backend URL

3. Deploy the `dist/` folder

## 🤝 Contributing

1. Make changes in a feature branch
2. Test both frontend and backend
3. Ensure all linters pass
4. Submit pull request

## 📝 License

This project is for educational and research purposes.

## 🆘 Getting Help

- Check the [Backend README](backend/README.md) for API documentation
- Review API docs at http://localhost:8000/docs when backend is running
- Check browser console and backend logs for errors
- Ensure all dependencies are installed correctly

---

**Made with ❤️ using React, TypeScript, FastAPI, PyTorch, and Conservative Q-Learning**
