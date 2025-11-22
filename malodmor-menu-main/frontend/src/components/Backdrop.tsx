import { motion } from "framer-motion";
import { type ReactNode } from "react";

interface BackdropProps {
  children: ReactNode;
  onClick: () => void;
}

export const Backdrop = ({ children, onClick }: BackdropProps) => {
  return (
    <motion.div
      onClick={onClick}
      className="fixed inset-0 z-40 backdrop-warm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};
