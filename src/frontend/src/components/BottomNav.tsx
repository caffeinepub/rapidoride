import { Link, useRouterState } from "@tanstack/react-router";
import { Clock, Home, PlusCircle, User } from "lucide-react";
import { motion } from "motion/react";

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/book", label: "Book", icon: PlusCircle },
  { path: "/history", label: "My Rides", icon: Clock },
  { path: "/profile", label: "Profile", icon: User },
];

export default function BottomNav() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <motion.nav
      initial={{ y: 80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="fixed bottom-0 left-0 right-0 z-50 flex justify-around items-center h-16 glass-card border-t border-border"
      style={{
        maxWidth: "480px",
        margin: "0 auto",
        left: "50%",
        transform: "translateX(-50%)",
      }}
    >
      {navItems.map(({ path, label, icon: Icon }) => {
        const isActive =
          path === "/" ? currentPath === "/" : currentPath.startsWith(path);
        return (
          <Link
            key={path}
            to={path}
            className="flex flex-col items-center gap-0.5 flex-1 py-2 relative"
          >
            <motion.div
              whileTap={{ scale: 0.85 }}
              className="flex flex-col items-center gap-0.5"
            >
              <div
                className={`relative p-1.5 rounded-xl transition-all duration-200 ${isActive ? "bg-primary/20" : ""}`}
              >
                <Icon
                  size={20}
                  className={`transition-colors duration-200 ${isActive ? "text-primary" : "text-muted-foreground"}`}
                />
                {isActive && (
                  <motion.div
                    layoutId="navIndicator"
                    className="absolute inset-0 rounded-xl bg-primary/10"
                  />
                )}
              </div>
              <span
                className={`text-[10px] font-semibold tracking-wide transition-colors duration-200 ${isActive ? "text-primary" : "text-muted-foreground"}`}
              >
                {label}
              </span>
            </motion.div>
          </Link>
        );
      })}
    </motion.nav>
  );
}
