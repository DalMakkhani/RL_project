import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Database, GitBranch, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Sparkles,
    title: "AI-Driven Clarification",
    description: "Intelligent question generation to understand user intent better",
  },
  {
    icon: Database,
    title: "600K+ Transitions",
    description: "Comprehensive offline RL dataset with rich conversational data",
  },
  {
    icon: GitBranch,
    title: "State Embeddings",
    description: "Advanced semantic representations of conversation states",
  },
  {
    icon: TrendingUp,
    title: "Conservative Q-Learning",
    description: "Robust offline reinforcement learning for optimal policy",
  },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            Offline Reinforcement Learning
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            AI-Driven Conversational
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
              Clarification System
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Leveraging Conservative Q-Learning on 600K+ conversation transitions to build
            intelligent clarification strategies that improve classification accuracy.
          </p>
          
          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate("/conversation")}
              className="group"
            >
              Start Using
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/dataset")}
            >
              Explore Dataset
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-20">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold text-center text-foreground mb-12"
        >
          Powerful Features
        </motion.h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-card border border-border rounded-2xl p-12"
        >
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <h3 className="text-4xl font-bold text-primary mb-2">626,635</h3>
              <p className="text-muted-foreground">Dataset Transitions</p>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-accent mb-2">3,206</h3>
              <p className="text-muted-foreground">Unique States</p>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-foreground mb-2">20</h3>
              <p className="text-muted-foreground">Final Categories</p>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
