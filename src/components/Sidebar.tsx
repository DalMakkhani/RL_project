import { Home, MessageSquare, Database } from "lucide-react";
import { NavLink } from "./NavLink";
import { motion } from "framer-motion";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: MessageSquare, label: "Conversation", path: "/conversation" },
  { icon: Database, label: "Dataset Explorer", path: "/dataset" },
];

export const Sidebar = () => {
  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <motion.h1 
          className="text-xl font-bold text-sidebar-foreground"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          AI Clarification
        </motion.h1>
        <p className="text-sm text-sidebar-foreground/60 mt-1">RL System</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item, index) => (
          <motion.div
            key={item.path}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <NavLink
              to={item.path}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-all"
              activeClassName="bg-sidebar-accent text-sidebar-foreground font-medium border-l-4 border-sidebar-primary"
              end
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          </motion.div>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="px-4 py-3 rounded-lg bg-sidebar-accent/50">
          <p className="text-xs text-sidebar-foreground/60">Version 1.0.0</p>
          <p className="text-xs text-sidebar-foreground/40 mt-1">Conservative Q-Learning</p>
        </div>
      </div>
    </aside>
  );
};
