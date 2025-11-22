import { forwardRef, useEffect, useRef } from "react";
import { motion, useAnimationControls } from "framer-motion";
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
    // Don't animate when the component first appears
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Trigger the "pulse" animation
    controls.start({
      // Animate the scale using keyframes: normal -> bigger -> normal
      scale: [1, 1.2, 1],
      transition: { duration: 0.4, ease: "easeInOut" },
    });
  }, [totalItems, controls]); // Effect depends on totalItems

  if (totalItems === 0) return null;

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      aria-label="View your order"
      className="fixed bottom-6 right-[calc(50%-32px)] bg-amber-900 text-amber-300 rounded-full shadow-lg w-16 h-16 flex items-center justify-center z-30 transition-colors"
      animate={controls}
      initial={{ scale: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-soup-icon lucide-soup"
      >
        <path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z" />
        <path d="M7 21h10" />
        <path d="M19.5 12 22 6" />
        <path d="M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62" />
        <path d="M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62" />
        <path d="M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62" />
      </svg>

      {/* Item Count Badge - no changes needed here */}
      <span className="absolute -top-1 -right-1 bg-amber-900 text-amber-300 text-xs rounded-full w-7 h-7 flex items-center justify-center border-2 border-white font-bold">
        {totalItems}
      </span>
    </motion.button>
  );
});
