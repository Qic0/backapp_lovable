import { motion } from "framer-motion";
import Header from "@/components/Header";
import KanbanBoard from "@/components/KanbanBoard";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <motion.main 
        className="pt-14"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <KanbanBoard />
      </motion.main>
    </div>
  );
};

export default Index;
