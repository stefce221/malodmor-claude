import { forwardRef, useEffect, useRef } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

interface FloatingCartButtonProps {
  onClick: () => void;
}

export const FloatingCartButton = forwardRef<
  HTMLButtonElement,
  FloatingCartButtonProps
>(({ onClick }, ref) => {
  const { totalItems } = useCart();
  const controls = useAnimationControls();
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    controls.start({
      scale: [1, 1.15, 1],
      transition: { duration: 0.4, ease: "easeInOut" },
    });
  }, [totalItems, controls]);

  if (totalItems === 0) return null;

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      aria-label="View your order"
      className="fixed bottom-6 right-[calc(50%-32px)] z-30 group"
      animate={controls}
      initial={{ scale: 0, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      {/* Glow effect behind the button */}
      <div className="absolute inset-0 bg-brand-500/40 rounded-full blur-xl scale-110 group-hover:scale-125 transition-transform duration-300" />

      {/* Main button */}
      <div className="relative w-16 h-16 bg-gradient-to-br from-espresso-700 via-espresso-800 to-espresso-900 rounded-full shadow-soft-xl flex items-center justify-center border-2 border-brand-500/30 group-hover:border-brand-400/50 transition-all duration-300">
        {/* Inner glow */}
        <div className="absolute inset-1 bg-gradient-to-br from-brand-400/20 to-transparent rounded-full" />

        {/* Icon */}
        <ShoppingBag className="w-6 h-6 text-brand-400 group-hover:text-brand-300 transition-colors relative z-10" />

        {/* Pulse ring animation */}
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-brand-500/50"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Badge */}
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="absolute -top-1 -right-1 w-7 h-7 bg-gradient-to-r from-brand-500 to-brand-600 text-espresso-950 text-xs font-bold rounded-full flex items-center justify-center shadow-soft-md border-2 border-cream-100"
      >
        {totalItems}
      </motion.span>
    </motion.button>
  );
});

FloatingCartButton.displayName = "FloatingCartButton";
