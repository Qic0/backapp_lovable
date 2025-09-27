import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";

const Header = () => {
  const location = useLocation();

  const navVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 }
    }
  };

  return (
    <motion.header 
      className="fixed top-0 left-0 right-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <motion.h1 
            className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="animate-pulse">Aslan.CRM</span>
          </motion.h1>
        </Link>
        
        <motion.nav 
          className="flex items-center space-x-6"
          variants={navVariants}
          initial="hidden"
          animate="visible"
        >
          {[
            { to: "/", label: "Панель" },
            { to: "/zakazi", label: "Заказы" },
            { to: "/zadachi", label: "Задачи" },
            { to: "/workers", label: "Сотрудники" },
            { to: "/analitika", label: "Аналитика" },
          ].map((item) => (
            <motion.div key={item.to} variants={itemVariants}>
              <Link
                to={item.to}
                className={`text-sm font-medium transition-all duration-300 hover:text-primary relative group ${
                  location.pathname === item.to 
                    ? "text-primary" 
                    : "text-muted-foreground"
                }`}
              >
                {item.label}
                <motion.div
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary"
                  initial={{ scaleX: location.pathname === item.to ? 1 : 0 }}
                  animate={{ scaleX: location.pathname === item.to ? 1 : 0 }}
                  whileHover={{ scaleX: 1 }}
                  transition={{ duration: 0.2 }}
                  style={{ originX: 0 }}
                />
              </Link>
            </motion.div>
          ))}
        </motion.nav>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link to="/profile">
            <Button variant="outline" size="sm">
              Профиль
            </Button>
          </Link>
        </motion.div>
      </div>
    </motion.header>
  );
};

export default Header;