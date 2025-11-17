"""
LLM Integration Module for Natural Response Generation
Supports both template-based (fast) and LLM-based (natural) response generation
"""

import logging
from typing import Dict, Optional

logger = logging.getLogger(__name__)


class ResponseGenerator:
    """
    Generates natural language responses from model outputs
    Supports multiple modes: template, llm, or hybrid
    """
    
    def __init__(self, mode: str = "template"):
        """
        Initialize response generator
        
        Args:
            mode: "template" (fast, no LLM), "llm" (natural, uses LLM), or "hybrid"
        """
        self.mode = mode
        
        # Template-based responses for common patterns
        self.question_templates = {
            "greeting": [
                "Hello! I'm here to help clarify your issue.",
                "I'd like to understand your situation better.",
                "Let me ask you a few questions to help resolve this."
            ],
            "clarification": [
                "To better assist you, {question}",
                "I need a bit more information: {question}",
                "Could you help me understand: {question}"
            ],
            "classification": [
                "Based on our conversation, I've identified this as: **{category}**",
                "I've classified your issue as: **{category}**",
                "This appears to be a case of: **{category}**"
            ]
        }
    
    def generate_response(self, 
                         action: str, 
                         action_type: str,
                         confidence: float,
                         context: Optional[Dict] = None) -> str:
        """
        Generate a natural response based on the model's action
        
        Args:
            action: The action text from the model (question or category)
            action_type: "question" or "classification"
            confidence: Model confidence score
            context: Additional context (user history, etc.)
        
        Returns:
            Natural language response
        """
        if action_type == "question":
            return self._generate_question_response(action, confidence)
        else:
            return self._generate_classification_response(action, confidence)
    
    def _generate_question_response(self, question: str, confidence: float) -> str:
        """Generate natural response for a clarifying question"""
        
        if self.mode == "template":
            # Simple template-based (fast, no LLM needed)
            if confidence > 0.8:
                return f"To better assist you, {question.lower()}"
            else:
                return f"I'd like to understand better: {question.lower()}"
        
        elif self.mode == "llm":
            # Use LLM for more natural phrasing (implement if needed)
            return self._llm_rephrase_question(question, confidence)
        
        else:  # hybrid
            # Use templates for high confidence, LLM for low confidence
            if confidence > 0.75:
                return f"To help resolve this, {question.lower()}"
            else:
                return self._llm_rephrase_question(question, confidence)
    
    def _generate_classification_response(self, category: str, confidence: float) -> str:
        """Generate natural response for final classification"""
        
        # Make category more readable
        readable_category = category.replace("_", " ").title()
        
        if confidence > 0.8:
            return (f"Based on our conversation, I've classified your issue as: "
                   f"**{readable_category}**\n\n"
                   f"Confidence: {confidence*100:.1f}%")
        else:
            return (f"I believe this is a case of: **{readable_category}**\n\n"
                   f"Confidence: {confidence*100:.1f}% "
                   f"(You may want to verify this classification)")
    
    def _llm_rephrase_question(self, question: str, confidence: float) -> str:
        """
        Use LLM to rephrase question naturally
        
        This is a placeholder for LLM integration.
        You can integrate models like:
        - Llama 3.2 (local, via Ollama)
        - GPT-3.5/4 (via OpenAI API)
        - Claude (via Anthropic API)
        """
        
        # Placeholder: For now, return a slightly enhanced template
        # TODO: Implement actual LLM call if needed
        
        logger.info(f"LLM rephrasing requested for: {question}")
        
        # For demonstration, return enhanced template
        intros = [
            "I'd like to help you resolve this quickly. ",
            "To provide the best assistance, ",
            "Let me gather a bit more information: "
        ]
        
        import random
        intro = random.choice(intros)
        return f"{intro}{question.lower()}"
    
    def generate_greeting(self, initial: bool = True) -> str:
        """Generate a greeting message"""
        if initial:
            return ("Hello! I'm here to help clarify your issue and route it to the right team. "
                   "Please describe your complaint, and I'll ask a few questions to better understand the situation.")
        else:
            return "Let's continue. Please provide your response to the question above."


# Example integration with Ollama (local Llama)
class OllamaResponseGenerator(ResponseGenerator):
    """
    Enhanced response generator using Ollama for local LLM inference
    Requires: pip install ollama
    """
    
    def __init__(self, model: str = "llama3.2:latest"):
        super().__init__(mode="llm")
        self.model = model
        self.ollama_available = False
        
        try:
            import ollama
            self.ollama = ollama
            self.ollama_available = True
            logger.info(f"Ollama integration enabled with model: {model}")
        except ImportError:
            logger.warning("Ollama not installed. Falling back to templates.")
            self.mode = "template"
    
    def _llm_rephrase_question(self, question: str, confidence: float) -> str:
        """Use Ollama to rephrase the question naturally"""
        
        if not self.ollama_available:
            return super()._llm_rephrase_question(question, confidence)
        
        try:
            prompt = f"""Rephrase this customer service question to sound more natural and empathetic, 
but keep it concise (under 30 words). Make it conversational but professional.

Original question: {question}

Natural rephrasing:"""
            
            response = self.ollama.generate(
                model=self.model,
                prompt=prompt,
                options={
                    "temperature": 0.7,
                    "max_tokens": 50
                }
            )
            
            rephrased = response['response'].strip()
            return rephrased
            
        except Exception as e:
            logger.error(f"Ollama rephrasing failed: {e}")
            return super()._llm_rephrase_question(question, confidence)


# Example integration with OpenAI
class OpenAIResponseGenerator(ResponseGenerator):
    """
    Enhanced response generator using OpenAI GPT models
    Requires: pip install openai
    """
    
    def __init__(self, api_key: str, model: str = "gpt-3.5-turbo"):
        super().__init__(mode="llm")
        self.model = model
        self.openai_available = False
        
        try:
            import openai
            self.client = openai.OpenAI(api_key=api_key)
            self.openai_available = True
            logger.info(f"OpenAI integration enabled with model: {model}")
        except ImportError:
            logger.warning("OpenAI not installed. Falling back to templates.")
            self.mode = "template"
    
    def _llm_rephrase_question(self, question: str, confidence: float) -> str:
        """Use OpenAI to rephrase the question naturally"""
        
        if not self.openai_available:
            return super()._llm_rephrase_question(question, confidence)
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a helpful customer service assistant. Rephrase questions to be natural and empathetic while staying concise."},
                    {"role": "user", "content": f"Rephrase: {question}"}
                ],
                max_tokens=50,
                temperature=0.7
            )
            
            rephrased = response.choices[0].message.content.strip()
            return rephrased
            
        except Exception as e:
            logger.error(f"OpenAI rephrasing failed: {e}")
            return super()._llm_rephrase_question(question, confidence)
