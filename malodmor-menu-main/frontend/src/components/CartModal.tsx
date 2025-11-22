import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { Backdrop } from "./Backdrop";
import { uiText } from "../helpers/ui.translations";
import { Modal } from "./Modal";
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
    // Get original body overflow
    const originalStyle = window.getComputedStyle(document.body).overflow;
    // Prevent scrolling on mount
    document.body.style.overflow = "hidden";
    // Re-enable scrolling when component unmounts
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  const { cart, updateQuantity, removeFromCart, totalPrice } = useCart();

  useEffect(() => {
    // 1. Add a "fake" history entry when the modal opens
    // We add a hash to the URL, which is a common practice for this.
    const modalUrl = window.location.pathname + "#cart";
    window.history.pushState({ modal: true }, "", modalUrl);

    // 2. Define a handler for the 'popstate' event
    const handlePopState = () => {
      // The popstate event fires when the user navigates back.
      // We just need to call our existing onClose function.
      onClose();
    };

    // 3. Listen for the back button press
    window.addEventListener("popstate", handlePopState);

    // 4. CRITICAL: Cleanup function
    return () => {
      window.removeEventListener("popstate", handlePopState);
      // If the modal is closed by clicking the backdrop (not the back button),
      // we need to manually go back to remove our fake history entry.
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
      width: "clamp(300px, 90vw, 448px)",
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
      >
        <motion.div variants={contentVariants}>
          <Modal isOpen={true} onClose={onClose} title={uiText.yourOrder[lang]}>
            <div className="p-4">
              {cart.length > 0 ? (
                <div className="space-y-4">
                  <div className="max-h-96 overflow-y-auto pr-2">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between border-b py-3"
                      >
                        <div>
                          <h4 className="font-semibold">{item.name[lang]}</h4>
                          <p className="text-gray-800 font-medium">
                            {item.price} ден
                          </p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <input
                            type="number"
                            min="1"
                            aria-label={`Quantity for ${item.name.en}`}
                            value={item.quantity}
                            onChange={(e) =>
                              updateQuantity(
                                item.id,
                                parseInt(e.target.value, 10)
                              )
                            }
                            className="w-16 p-1 border rounded text-center"
                          />
                          <button
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name.en} from cart`}
                            className="text-red-500 hover:text-red-700 text-2xl font-bold"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center text-right font-bold text-xl pt-4">
                    <span>{uiText.total[lang]}</span>
                    <span>{totalPrice.toFixed(2)} ден</span>
                  </div>
                </div>
              ) : (
                <p className="py-8 text-center text-gray-600">
                  {uiText.orderIsEmpty[lang]}
                </p>
              )}
            </div>
          </Modal>
        </motion.div>
      </motion.div>
    </Backdrop>
  );
};
