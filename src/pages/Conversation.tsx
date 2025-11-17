import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, RotateCcw, Loader2, AlertCircle } from "lucide-react";
import { ChatMessage } from "@/components/ChatMessage";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { processConversation, ConversationHistory, checkHealth } from "@/lib/api";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Conversation() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm here to help clarify your issue. Please describe your complaint.",
    },
  ]);
  const [input, setInput] = useState("");
  const [initialComplaint, setInitialComplaint] = useState<string>("");
  const [conversationHistory, setConversationHistory] = useState<ConversationHistory[]>([]);
  const [finalCategory, setFinalCategory] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [questionsAsked, setQuestionsAsked] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);

  // Check backend health on mount
  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      const health = await checkHealth();
      if (health.model_loaded) {
        setBackendStatus('online');
      } else {
        setBackendStatus('offline');
        toast.error('Backend is online but model is not loaded');
      }
    } catch (error) {
      setBackendStatus('offline');
      console.error('Backend health check failed:', error);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    if (backendStatus !== 'online') {
      toast.error('Backend is not available. Please start the backend server.');
      return;
    }

    const userMessage = input.trim();
    setInput("");
    setIsLoading(true);

    // Add user message to chat
    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: userMessage },
    ];
    setMessages(newMessages);

    try {
      // First message is the initial complaint
      let complaint = initialComplaint;
      let history = conversationHistory;

      if (!initialComplaint) {
        // This is the first user message
        complaint = userMessage;
        setInitialComplaint(userMessage);
      } else if (lastQuestion) {
        // User is answering a clarifying question
        const newHistory = [
          ...history,
          { question: lastQuestion, answer: userMessage }
        ];
        history = newHistory;
        setConversationHistory(newHistory);
        setLastQuestion(null);
      }

      // Get next action from backend
      const response = await processConversation({
        initial_complaint: complaint,
        conversation_history: history,
      });

      setQuestionsAsked(response.questions_asked);
      setConfidence(response.confidence);

      // Add assistant response
      let assistantMessage = response.next_action;
      
      if (response.action_type === 'classification') {
        setFinalCategory(response.final_category);
        assistantMessage = `Based on our conversation, I've classified your issue as: **${response.final_category}**\n\nConfidence: ${(response.confidence * 100).toFixed(1)}%`;
      } else {
        // Store the question for next turn
        setLastQuestion(response.next_action);
      }

      setMessages([
        ...newMessages,
        { role: "assistant", content: assistantMessage },
      ]);

    } catch (error: any) {
      console.error('Error processing conversation:', error);
      toast.error('Failed to process message. Please check if the backend is running.');
      
      // Add error message
      setMessages([
        ...newMessages,
        { 
          role: "assistant", 
          content: "I'm sorry, I'm having trouble connecting to the backend. Please ensure the server is running." 
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        role: "assistant",
        content: "Hello! I'm here to help clarify your issue. Please describe your complaint.",
      },
    ]);
    setInput("");
    setInitialComplaint("");
    setConversationHistory([]);
    setFinalCategory(null);
    setConfidence(null);
    setQuestionsAsked(0);
    setLastQuestion(null);
    toast.success('Conversation reset');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Conversation Simulator</h1>
              <p className="text-muted-foreground mt-1">
                Test AI clarifying questions in real-time
              </p>
              <div className="flex items-center gap-2 mt-2">
                <div className={`w-2 h-2 rounded-full ${
                  backendStatus === 'online' ? 'bg-green-500' : 
                  backendStatus === 'offline' ? 'bg-red-500' : 'bg-yellow-500'
                }`} />
                <span className="text-xs text-muted-foreground">
                  Backend: {backendStatus === 'online' ? 'Connected' : 
                           backendStatus === 'offline' ? 'Offline' : 'Checking...'}
                </span>
              </div>
            </div>
            <Button variant="outline" onClick={handleReset} disabled={isLoading}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </motion.div>

        {backendStatus === 'offline' && (
          <Alert className="mb-6" variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Backend server is not running. Please start the backend with: <code className="bg-muted px-2 py-1 rounded">cd backend && python main.py</code>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chat Area */}
          <div className="lg:col-span-2">
            <Card className="h-[600px] flex flex-col">
              <div className="flex-1 overflow-auto p-6 space-y-4">
                {messages.map((message, index) => (
                  <ChatMessage
                    key={index}
                    role={message.role}
                    content={message.content}
                    delay={index * 0.1}
                  />
                ))}
              </div>

              <div className="p-4 border-t border-border">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && !isLoading && handleSend()}
                    placeholder={isLoading ? "Processing..." : "Type your message..."}
                    className="flex-1"
                    disabled={isLoading || backendStatus !== 'online'}
                  />
                  <Button 
                    onClick={handleSend} 
                    disabled={!input.trim() || isLoading || backendStatus !== 'online'}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Info Panel */}
          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-4">Session Info</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Questions Asked</p>
                  <p className="text-2xl font-bold text-foreground">
                    {questionsAsked}
                  </p>
                </div>

                {finalCategory && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <p className="text-sm text-muted-foreground mb-2">Final Category</p>
                    <Badge className="text-sm">{finalCategory}</Badge>
                  </motion.div>
                )}

                {confidence !== null && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <p className="text-sm text-muted-foreground">Confidence</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${confidence * 100}%` }}
                          transition={{ duration: 0.5 }}
                          className="h-full bg-primary"
                        />
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {(confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  </motion.div>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-foreground mb-2">How it works</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Describe your initial complaint</li>
                <li>• AI asks clarifying questions</li>
                <li>• Provide detailed answers</li>
                <li>• System predicts final category</li>
                <li>• View reward score based on accuracy</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
