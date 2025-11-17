"""
Utility functions for the Conversational Clarity Engine backend
"""

def format_conversation_history(messages):
    """
    Format frontend messages into conversation history for the model
    
    Args:
        messages: List of message objects from frontend
    
    Returns:
        List of Q&A pairs in format [{"question": "...", "answer": "..."}]
    """
    history = []
    
    # Skip the first assistant message (greeting)
    filtered_messages = [m for m in messages if not (m.get('role') == 'assistant' and 
                        'describe your complaint' in m.get('content', '').lower())]
    
    # Pair questions and answers
    i = 0
    while i < len(filtered_messages) - 1:
        if filtered_messages[i].get('role') == 'user':
            user_msg = filtered_messages[i]['content']
            
            # Check if next message is from assistant
            if i + 1 < len(filtered_messages) and filtered_messages[i + 1].get('role') == 'assistant':
                assistant_msg = filtered_messages[i + 1]['content']
                
                # Determine if assistant message is a question or classification
                if '?' in assistant_msg or any(starter in assistant_msg for starter in 
                    ['Can you', 'Is it', 'What', 'When', 'Where', 'How', 'Does', 'Are you']):
                    history.append({
                        "question": assistant_msg,
                        "answer": user_msg
                    })
                
                i += 2
            else:
                i += 1
        else:
            i += 1
    
    return history


def calculate_reward(questions_asked, correct_classification, max_questions=3):
    """
    Calculate reward based on conversation efficiency
    
    Args:
        questions_asked: Number of clarifying questions asked
        correct_classification: Whether final classification was correct
        max_questions: Maximum allowed questions
    
    Returns:
        Reward value and normalized score (0-1)
    """
    if correct_classification:
        # Reward: +20 for correct classification, -1 per question
        reward = 20 - questions_asked
    else:
        # Penalty for incorrect classification
        reward = -10
    
    # Normalize to 0-1 scale for display
    max_reward = 20  # All correct, 0 questions
    min_reward = -10  # Incorrect classification
    normalized = (reward - min_reward) / (max_reward - min_reward)
    
    return reward, normalized
