import { motion } from "framer-motion";
import { StatsCard } from "@/components/StatsCard";
import { MessageSquare, FolderTree, Database, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Mock data
const questionFrequency = [
  { question: "Q1", count: 45 },
  { question: "Q2", count: 38 },
  { question: "Q3", count: 52 },
  { question: "Q4", count: 31 },
  { question: "Q5", count: 23 },
];

const categoryDistribution = [
  { name: "Technical", value: 35 },
  { name: "Billing", value: 25 },
  { name: "Account", value: 20 },
  { name: "Feature", value: 15 },
  { name: "Other", value: 5 },
];

const growthTrend = [
  { month: "Jan", transitions: 50000 },
  { month: "Feb", transitions: 120000 },
  { month: "Mar", transitions: 280000 },
  { month: "Apr", transitions: 450000 },
  { month: "May", transitions: 626635 },
];

const sampleData = [
  {
    id: 1,
    complaint: "Unable to login to my account",
    question: "Have you tried resetting your password?",
    answer: "Yes, but email not received",
    category: "Technical Support",
    reward: 0.85,
    stateId: "S_1001",
  },
  {
    id: 2,
    complaint: "Charged twice for subscription",
    question: "Can you provide the transaction dates?",
    answer: "April 15 and April 16",
    category: "Billing Issue",
    reward: 0.92,
    stateId: "S_1002",
  },
  {
    id: 3,
    complaint: "Cannot access premium features",
    question: "What features are you trying to access?",
    answer: "Advanced analytics dashboard",
    category: "Account Management",
    reward: 0.78,
    stateId: "S_1003",
  },
];

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

export default function Dataset() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-foreground">Dataset Explorer</h1>
          <p className="text-muted-foreground mt-1">
            Analyze the offline RL dataset and conversation patterns
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Clarifying Questions"
            value="189"
            icon={MessageSquare}
            trend="+12% this month"
            delay={0}
          />
          <StatsCard
            title="Final Categories"
            value="20"
            icon={FolderTree}
            delay={0.1}
          />
          <StatsCard
            title="Dataset Transitions"
            value="626,635"
            icon={Database}
            trend="+40% growth"
            delay={0.2}
          />
          <StatsCard
            title="Unique States"
            value="3,206"
            icon={Activity}
            delay={0.3}
          />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Question Frequency</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={questionFrequency}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="question" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Category Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => entry.name}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Dataset Growth Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={growthTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="transitions" 
                    stroke="hsl(var(--accent))" 
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--accent))", r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Data Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Sample Dataset Transitions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Complaint</TableHead>
                      <TableHead>Bot Question</TableHead>
                      <TableHead>User Answer</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Reward</TableHead>
                      <TableHead>State ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sampleData.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-medium max-w-xs truncate">
                          {row.complaint}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{row.question}</TableCell>
                        <TableCell className="max-w-xs truncate">{row.answer}</TableCell>
                        <TableCell>{row.category}</TableCell>
                        <TableCell>
                          <span className="font-semibold text-success">
                            {row.reward.toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{row.stateId}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
