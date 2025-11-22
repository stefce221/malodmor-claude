import { motion } from "framer-motion";
import Logo from "../assets/logo.png"; // Make sure the path to your logo is correct

export const LoadingSpinner = () => {
  // This `variants` object defines the animation states
  const bubbleVariants = {
    // The 'breathing' animation state
    animate: {
      scale: [1, 1.1, 1], // Scale up to 110% and back down to 100%
      opacity: [0.7, 1, 0.7], // Fade slightly in and out
      transition: {
        duration: 2, // The animation takes 2 seconds
        ease: "easeInOut",
        repeat: Infinity, // Repeat the animation forever
      },
    },
  };

  return (
    <div className="flex justify-center items-center w-full h-full py-16">
      <div className="relative w-24 h-24">
        {/* The "breathing" bubble effect */}
        <motion.div
          className="absolute inset-0 bg-amber-200 rounded-full"
          variants={bubbleVariants}
          animate="animate"
        />
        {/* The logo sits on top */}
        <div className="absolute inset-0 flex justify-center items-center">
          <img src={Logo} alt="Loading..." className="w-16 h-16" />
        </div>
      </div>
    </div>
  );
};
