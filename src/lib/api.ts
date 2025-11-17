import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ConversationHistory {
  question: string;
  answer: string;
}

export interface ConversationRequest {
  initial_complaint: string;
  conversation_history: ConversationHistory[];
}

export interface ConversationResponse {
  next_action: string;
  action_type: 'question' | 'classification';
  final_category: string | null;
  confidence: number;
  questions_asked: number;
  conversation_complete: boolean;
}

export interface StatsResponse {
  total_actions: number;
  clarifying_questions: number;
  final_categories: number;
  model_type: string;
  embedding_model: string;
  device: string;
}

export interface CategoriesResponse {
  categories: string[];
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
}

// Health check
export const checkHealth = async (): Promise<HealthResponse> => {
  const response = await api.get<HealthResponse>('/');
  return response.data;
};

// Process conversation turn
export const processConversation = async (
  request: ConversationRequest
): Promise<ConversationResponse> => {
  const response = await api.post<ConversationResponse>('/api/conversation', request);
  return response.data;
};

// Get model statistics
export const getStats = async (): Promise<StatsResponse> => {
  const response = await api.get<StatsResponse>('/api/stats');
  return response.data;
};

// Get all categories
export const getCategories = async (): Promise<string[]> => {
  const response = await api.get<CategoriesResponse>('/api/categories');
  return response.data.categories;
};

// Reset conversation (client-side only, no API call needed)
export const resetConversation = () => {
  return { status: 'reset' };
};

export default api;
