import torch
import torch.nn as nn
import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Optional
import logging
import os

logger = logging.getLogger(__name__)


class QNet(nn.Module):
    """Q-Network for Conservative Q-Learning"""
    def __init__(self, input_dim=384, n_actions=211, hidden_dim=256, dropout=0.2):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, n_actions)
        )
    
    def forward(self, x):
        return self.net(x)


class BCNet(nn.Module):
    """Behavioral Cloning Network"""
    def __init__(self, input_dim=384, n_classes=211, hidden_dim=256, dropout=0.3):
        super().__init__()
        self.model = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(inplace=True),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(inplace=True),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, n_classes)
        )
    
    def forward(self, x):
        return self.model(x)


class ConversationalClarityEngine:
    """Main engine for conversational clarification using trained RL models"""
    
    def __init__(self, model_dir: str = "saved_models", use_bc: bool = False):
        """
        Initialize the conversational clarity engine
        
        Args:
            model_dir: Directory containing saved models
            use_bc: If True, use Behavioral Cloning model, else use CQL model
        """
        self.model_dir = model_dir
        self.use_bc = use_bc
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
        logger.info(f"Using device: {self.device}")
        
        # Load embedding model
        logger.info("Loading sentence transformer model...")
        self.embedder = SentenceTransformer('all-MiniLM-L6-v2')
        
        # Load actions and mappings
        self._load_actions()
        
        # Load trained model
        self._load_model()
        
        logger.info("ConversationalClarityEngine initialized successfully")
    
    def _load_actions(self):
        """Load action mappings and categories"""
        actions_path = os.path.join(self.model_dir, "actions.npy")
        action2id_path = os.path.join(self.model_dir, "action2id.npy")
        questions_path = os.path.join(self.model_dir, "clarifying_questions.npy")
        categories_path = os.path.join(self.model_dir, "final_categories.npy")
        
        if os.path.exists(actions_path) and os.path.exists(action2id_path):
            self.action_list = np.load(actions_path, allow_pickle=True).tolist()
            self.action2id = np.load(action2id_path, allow_pickle=True).item()
            self.id2action = {v: k for k, v in self.action2id.items()}
        else:
            # Fallback: load from dataset
            logger.warning("Action files not found, loading from dataset...")
            self._load_actions_from_dataset()
        
        # Load clarifying questions and final categories from files (instead of heuristic)
        if os.path.exists(questions_path) and os.path.exists(categories_path):
            self.clarifying_questions = np.load(questions_path, allow_pickle=True).tolist()
            self.final_categories = np.load(categories_path, allow_pickle=True).tolist()
        else:
            # Fallback to heuristic only if files don't exist
            logger.warning("Question/category files not found, using heuristic...")
            self.clarifying_questions = []
            self.final_categories = []
            
            for action in self.action_list:
                # Heuristic: Questions typically end with '?' or have specific patterns
                if '?' in action or action.startswith(('Can you', 'Is it', 'What', 'When', 'Where', 'How', 'Does')):
                    self.clarifying_questions.append(action)
                else:
                    self.final_categories.append(action)
        
        self.clarifying_questions_set = set(self.clarifying_questions)
        self.final_categories_set = set(self.final_categories)
        
        logger.info(f"Loaded {len(self.clarifying_questions)} clarifying questions")
        logger.info(f"Loaded {len(self.final_categories)} final categories")
    
    def _load_actions_from_dataset(self):
        """Fallback method to load actions from dataset"""
        dataset_path = "../RL_dataset.csv"
        if os.path.exists(dataset_path):
            df = pd.read_csv(dataset_path)
            
            # Extract clarifying questions
            clarifying_questions = set()
            for i in range(1, 4):  # max 3 turns
                col = f'bot_q_{i}'
                if col in df.columns:
                    unique_qs = df[col].dropna().unique()
                    clarifying_questions.update(unique_qs)
            
            clarifying_questions = sorted(clarifying_questions)
            final_categories = sorted(df['final_category'].unique())
            
            self.action_list = clarifying_questions + final_categories
            self.action2id = {act: idx for idx, act in enumerate(self.action_list)}
            self.id2action = {idx: act for act, idx in self.action2id.items()}
        else:
            raise FileNotFoundError("Cannot load actions: no saved files or dataset found")
    
    def _load_model(self):
        """Load the trained Q-network or BC network"""
        model_name = "bc_model.pt" if self.use_bc else "cql_model.pt"
        model_path = os.path.join(self.model_dir, model_name)
        
        input_dim = 384  # MiniLM embedding dimension
        n_actions = len(self.action_list)
        
        if self.use_bc:
            self.model = BCNet(input_dim=input_dim, n_classes=n_actions)
        else:
            self.model = QNet(input_dim=input_dim, n_actions=n_actions)
        
        if os.path.exists(model_path):
            logger.info(f"Loading model from {model_path}")
            self.model.load_state_dict(torch.load(model_path, map_location=self.device))
            self.model.to(self.device)
            self.model.eval()
        else:
            logger.warning(f"Model file {model_path} not found. Using untrained model.")
            self.model.to(self.device)
            self.model.eval()
    
    def _build_state_text(self, initial_complaint: str, conversation_history: List[Dict]) -> str:
        """Build state text from initial complaint and conversation history"""
        state_parts = [initial_complaint]
        
        for turn in conversation_history:
            if 'question' in turn:
                state_parts.append(turn['question'])
            if 'answer' in turn:
                state_parts.append(turn['answer'])
        
        return " ".join(state_parts)
    
    def get_next_action(self, initial_complaint: str, conversation_history: List[Dict] = None, 
                       max_questions: int = 3) -> Dict:
        """
        Get the next action (question or classification) based on current state
        
        Args:
            initial_complaint: User's initial complaint
            conversation_history: List of previous Q&A pairs
            max_questions: Maximum number of clarifying questions to ask
        
        Returns:
            Dictionary with next action details
        """
        if conversation_history is None:
            conversation_history = []
        
        questions_asked = len(conversation_history)
        
        # Build state text
        state_text = self._build_state_text(initial_complaint, conversation_history)
        
        # Encode state
        state_embedding = self.embedder.encode([state_text])[0]
        state_tensor = torch.tensor([state_embedding], dtype=torch.float32).to(self.device)
        
        # Get model predictions
        with torch.no_grad():
            q_values = self.model(state_tensor).squeeze(0)
            
            # Apply softmax to get probabilities
            probabilities = torch.softmax(q_values, dim=0)
            
            # Get top action
            action_id = torch.argmax(q_values).item()
            action_text = self.id2action[action_id]
            confidence = probabilities[action_id].item()
        
        # Determine if it's a question or final classification
        is_question = action_text in self.clarifying_questions_set
        
        # If we've asked max questions, force classification
        if questions_asked >= max_questions and is_question:
            # Find best classification action
            classification_mask = torch.tensor([
                1.0 if self.id2action[i] in self.final_categories_set else -float('inf')
                for i in range(len(self.id2action))
            ]).to(self.device)
            
            masked_q_values = q_values + classification_mask
            action_id = torch.argmax(masked_q_values).item()
            action_text = self.id2action[action_id]
            is_question = False
            confidence = torch.softmax(masked_q_values, dim=0)[action_id].item()
        
        # Build response
        response = {
            "next_action": action_text,
            "action_type": "question" if is_question else "classification",
            "final_category": action_text if not is_question else None,
            "confidence": float(confidence),
            "questions_asked": questions_asked,
            "conversation_complete": not is_question
        }
        
        return response
    
    def get_stats(self) -> Dict:
        """Get model statistics"""
        return {
            "total_actions": len(self.action_list),
            "clarifying_questions": len(self.clarifying_questions),
            "final_categories": len(self.final_categories),
            "model_type": "Behavioral Cloning" if self.use_bc else "Conservative Q-Learning",
            "embedding_model": "all-MiniLM-L6-v2",
            "device": str(self.device)
        }
    
    def get_categories(self) -> List[str]:
        """Get all final categories"""
        return self.final_categories
