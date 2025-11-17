from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import logging

from models import ConversationalClarityEngine
from llm_integration import ResponseGenerator

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Conversational Clarity Engine API",
    description="Backend API for AI-driven conversational clarification system",
    version="1.0.0"
)

# CORS middleware for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:8080", "http://localhost:8081"],  # Vite default ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the model and response generator
try:
    engine = ConversationalClarityEngine()
    logger.info("Conversational Clarity Engine loaded successfully")
    
    # Initialize response generator (template mode for speed)
    # Change to "llm" or "hybrid" if you want LLM integration
    response_gen = ResponseGenerator(mode="template")
    logger.info("Response generator initialized in template mode")
except Exception as e:
    logger.error(f"Failed to load model: {e}")
    engine = None
    response_gen = None


# Request/Response Models
class ConversationRequest(BaseModel):
    initial_complaint: str
    conversation_history: List[dict] = []  # [{"question": "...", "answer": "..."}]


class ConversationResponse(BaseModel):
    next_action: str
    action_type: str  # "question" or "classification"
    final_category: Optional[str] = None
    confidence: float
    questions_asked: int
    conversation_complete: bool


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool


# API Endpoints
@app.get("/", response_model=HealthResponse)
async def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": engine is not None
    }


@app.post("/api/conversation", response_model=ConversationResponse)
async def process_conversation(request: ConversationRequest):
    """
    Process a conversation turn and return the next action (question or classification)
    """
    if engine is None or response_gen is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        # Get action from the trained model
        result = engine.get_next_action(
            initial_complaint=request.initial_complaint,
            conversation_history=request.conversation_history
        )
        
        # Enhance response with natural language generation
        natural_response = response_gen.generate_response(
            action=result["next_action"],
            action_type=result["action_type"],
            confidence=result["confidence"]
        )
        
        # Replace the raw action with natural response
        result["next_action"] = natural_response
        
        return result
    except Exception as e:
        logger.error(f"Error processing conversation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/conversation/reset")
async def reset_conversation():
    """Reset the conversation state"""
    return {"status": "reset", "message": "Conversation reset successfully"}


@app.get("/api/stats")
async def get_stats():
    """Get model statistics and information"""
    if engine is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        stats = engine.get_stats()
        return stats
    except Exception as e:
        logger.error(f"Error getting stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/categories")
async def get_categories():
    """Get all available final categories"""
    if engine is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        categories = engine.get_categories()
        return {"categories": categories}
    except Exception as e:
        logger.error(f"Error getting categories: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
