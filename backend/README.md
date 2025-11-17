# Conversational Clarity Engine Backend

Backend API server for the AI-driven conversational clarification system using Conservative Q-Learning.

## Setup

### Prerequisites
- Python 3.9+
- pip

### Installation

1. Create a virtual environment (recommended):
```bash
python -m venv venv
```

2. Activate the virtual environment:
- Windows:
  ```bash
  venv\Scripts\activate
  ```
- Linux/Mac:
  ```bash
  source venv/bin/activate
  ```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

### Training and Exporting Models

Before running the backend, you need to train and export the models from the Jupyter notebook:

1. Open `optimzed.ipynb` in Jupyter or VS Code
2. Run all cells up to and including "Step 8: Export Models for Backend Deployment"
3. This will create the `saved_models/` directory with all necessary model files

## Running the Backend

Start the FastAPI server:

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- API: http://localhost:8000
- Interactive Docs: http://localhost:8000/docs
- Alternative Docs: http://localhost:8000/redoc

## API Endpoints

### GET /
Health check endpoint
- Returns: `{"status": "healthy", "model_loaded": true}`

### POST /api/conversation
Process a conversation turn
- Request body:
  ```json
  {
    "initial_complaint": "string",
    "conversation_history": [
      {"question": "...", "answer": "..."}
    ]
  }
  ```
- Response:
  ```json
  {
    "next_action": "string",
    "action_type": "question" or "classification",
    "final_category": "string" or null,
    "confidence": 0.95,
    "questions_asked": 2,
    "conversation_complete": false
  }
  ```

### GET /api/stats
Get model statistics
- Returns model information and statistics

### GET /api/categories
Get all available final categories
- Returns: `{"categories": [...]}`

## Development

### Project Structure
```
backend/
├── main.py              # FastAPI application
├── models.py            # Model classes and inference logic
├── utils.py             # Utility functions
├── requirements.txt     # Python dependencies
└── saved_models/        # Trained model files (created by notebook)
    ├── cql_model.pt
    ├── bc_model.pt
    ├── actions.npy
    ├── action2id.npy
    └── ...
```

### Testing

You can test the API using the interactive docs at http://localhost:8000/docs or with curl:

```bash
curl -X POST "http://localhost:8000/api/conversation" \
  -H "Content-Type: application/json" \
  -d '{
    "initial_complaint": "The street light is not working",
    "conversation_history": []
  }'
```

## Deployment

For production deployment, use a production ASGI server like Gunicorn with Uvicorn workers:

```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## Troubleshooting

### Model Not Loading
- Ensure you've run the notebook export step (Step 8)
- Check that `saved_models/` directory exists with all required files
- Verify file paths in `models.py`

### CORS Issues
- Frontend origins are configured in `main.py`
- Add your frontend URL to `allow_origins` if deploying to different domain

### Port Already in Use
- Change the port in `main.py` or use: `uvicorn main:app --port 8001`
