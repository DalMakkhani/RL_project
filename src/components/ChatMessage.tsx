import { motion } from "framer-motion";
import { Bot, User } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  delay?: number;
}

export const ChatMessage = ({ role, content, delay = 0 }: ChatMessageProps) => {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? "bg-accent" : "bg-primary"
        }`}
      >
        {isUser ? (
          <User className="w-5 h-5 text-accent-foreground" />
        ) : (
          <Bot className="w-5 h-5 text-primary-foreground" />
        )}
      </div>
      <div
        className={`flex-1 max-w-[80%] px-4 py-3 rounded-lg ${
          isUser
            ? "bg-accent text-accent-foreground"
            : "bg-card border border-border text-card-foreground"
        }`}
      >
        <p className="text-sm leading-relaxed">{content}</p>
      </div>
    </motion.div>
  );
};
