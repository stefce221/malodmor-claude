import { motion } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Backdrop } from "./Backdrop";
import { uiText } from "../helpers/ui.translations";
import { useEffect } from "react";

export interface AnimationOrigin {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CartModalProps {
  onClose: () => void;
  lang: "en" | "mk";
  animationOrigin: AnimationOrigin;
}

export const CartModal = ({
  onClose,
  lang,
  animationOrigin,
}: CartModalProps) => {
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  const { cart, updateQuantity, removeFromCart, totalPrice } = useCart();

  useEffect(() => {
    const modalUrl = window.location.pathname + "#cart";
    window.history.pushState({ modal: true }, "", modalUrl);

    const handlePopState = () => {
      onClose();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (window.location.hash === "#cart") {
        window.history.back();
      }
    };
  }, [onClose]);

  const modalVariants = {
    hidden: {
      top: animationOrigin.y,
      left: animationOrigin.x,
      width: animationOrigin.width,
      height: animationOrigin.height,
      opacity: 0.5,
      borderRadius: "50%",
      transition: {
        duration: 0.3,
        ease: "easeIn",
      },
    },
    visible: {
      top: "50%",
      left: "50%",
      width: "clamp(320px, 90vw, 480px)",
      height: "auto",
      opacity: 1,
      borderRadius: "24px",
      transition: {
        type: "spring",
        damping: 20,
        stiffness: 300,
        delayChildren: 0.2,
      },
    },
    exit: {
      top: animationOrigin.y,
      left: animationOrigin.x,
      width: animationOrigin.width,
      height: animationOrigin.height,
      opacity: 0,
      borderRadius: "50%",
      transition: {
        duration: 0.3,
        ease: "easeOut",
      },
    },
  };

  const contentVariants = {
    hidden: {
      opacity: 0,
      y: 20,
      transition: { duration: 0.2, ease: "easeOut" },
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: "easeOut" },
    },
    exit: { opacity: 0, y: 20, transition: { duration: 0.2, ease: "easeIn" } },
  };

  return (
    <Backdrop onClick={onClose}>
      <motion.div
        onClick={(e) => e.stopPropagation()}
        style={{ position: "absolute", transform: "translate(-50%, -50%)" }}
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="bg-white shadow-soft-2xl overflow-hidden"
      >
        <motion.div variants={contentVariants}>
          {/* Header */}
          <div className="relative bg-gradient-to-r from-espresso-800 to-espresso-900 px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand-500/20 rounded-xl">
                  <ShoppingBag className="w-5 h-5 text-brand-400" />
                </div>
                <h2 className="text-xl font-bold text-cream-100">
                  {uiText.yourOrder[lang]}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-cream-300 hover:text-cream-100 hover:bg-white/10 transition-all duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Decorative element */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-400 via-brand-500 to-brand-400" />
          </div>

          {/* Content */}
          <div className="p-6 bg-gradient-to-b from-cream-50 to-white">
            {cart.length > 0 ? (
              <div className="space-y-4">
                {/* Items List */}
                <div className="max-h-80 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                  {cart.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="group p-4 bg-white rounded-xl border border-cream-200 shadow-soft-xs hover:shadow-soft transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-espresso-900 truncate">
                            {item.name[lang]}
                          </h4>
                          <p className="text-sm font-medium text-brand-600 mt-0.5">
                            {item.price} ден
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center bg-cream-100 rounded-lg overflow-hidden border border-cream-200">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.id,
                                  Math.max(1, item.quantity - 1)
                                )
                              }
                              className="p-2 text-espresso-600 hover:bg-cream-200 hover:text-espresso-900 transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-10 text-center font-semibold text-espresso-900 text-sm">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              className="p-2 text-espresso-600 hover:bg-cream-200 hover:text-espresso-900 transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Remove Button */}
                          <button
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name.en} from cart`}
                            className="p-2 text-espresso-400 hover:text-terracotta-600 hover:bg-terracotta-50 rounded-lg transition-all duration-200"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Item Total */}
                      <div className="mt-3 pt-3 border-t border-cream-100 flex justify-between items-center">
                        <span className="text-xs text-espresso-500">
                          {item.quantity} x {item.price} ден
                        </span>
                        <span className="font-bold text-espresso-900">
                          {(parseFloat(item.price) * item.quantity).toFixed(0)} ден
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Divider */}
                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-cream-200" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-white px-3 text-xs text-espresso-400 uppercase tracking-wider">
                      {uiText.total[lang].replace(":", "")}
                    </span>
                  </div>
                </div>

                {/* Total */}
                <div className="bg-gradient-to-r from-espresso-800 to-espresso-900 rounded-xl p-4 flex justify-between items-center shadow-soft-md">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-brand-500/20 rounded-lg">
                      <ShoppingBag className="w-4 h-4 text-brand-400" />
                    </div>
                    <span className="text-cream-300 font-medium">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)} {cart.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-cream-100">
                    {totalPrice.toFixed(0)} ден
                  </span>
                </div>
              </div>
            ) : (
              /* Empty State */
              <div className="py-12 text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-cream-100 flex items-center justify-center">
                  <ShoppingBag className="w-10 h-10 text-espresso-300" />
                </div>
                <p className="text-espresso-500 font-medium">
                  {uiText.orderIsEmpty[lang]}
                </p>
                <p className="text-sm text-espresso-400 mt-1">
                  {lang === "mk"
                    ? "Додајте нешто од менито"
                    : "Add something from the menu"}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </Backdrop>
  );
};
