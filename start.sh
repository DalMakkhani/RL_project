#!/bin/bash

echo "================================================"
echo "Conversational Clarity Engine - Startup Script"
echo "================================================"
echo ""

# Check if models exist
if [ ! -f "backend/saved_models/cql_model.pt" ]; then
    echo "[ERROR] Trained models not found!"
    echo "Please run the Jupyter notebook 'optimzed.ipynb' through Step 8 first."
    echo "This will train and export the models to backend/saved_models/"
    echo ""
    exit 1
fi

echo "[OK] Models found"
echo ""

# Check if backend venv exists
if [ ! -d "backend/venv" ]; then
    echo "[SETUP] Creating Python virtual environment..."
    cd backend
    python3 -m venv venv
    source venv/bin/activate
    echo "[SETUP] Installing Python dependencies..."
    pip install -r requirements.txt
    cd ..
    echo "[OK] Backend setup complete"
    echo ""
else
    echo "[OK] Backend virtual environment exists"
    echo ""
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "[SETUP] Installing frontend dependencies..."
    npm install
    echo "[OK] Frontend setup complete"
    echo ""
else
    echo "[OK] Frontend dependencies installed"
    echo ""
fi

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "[SETUP] Creating .env file..."
    cp .env.example .env
    echo "[OK] .env file created"
    echo ""
fi

echo "================================================"
echo "Starting Services..."
echo "================================================"
echo ""
echo "[INFO] Starting Backend Server (Port 8000)..."
echo "[INFO] Starting Frontend Server (Port 5173)..."
echo ""

# Start backend in background
cd backend
source venv/bin/activate
python main.py &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start frontend in background
npm run dev &
FRONTEND_PID=$!

echo ""
echo "================================================"
echo "Services Started Successfully!"
echo "================================================"
echo ""
echo "Backend:  http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo "Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
