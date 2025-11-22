import { motion } from "framer-motion";
import Logo from "../assets/logo.png";

export const LoadingSpinner = () => {
  return (
    <div className="flex justify-center items-center w-full h-full py-16">
      <div className="relative w-28 h-28">
        {/* Outer rotating ring */}
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-500 border-r-brand-400"
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        {/* Middle pulsing ring */}
        <motion.div
          className="absolute inset-2 rounded-full bg-gradient-to-br from-brand-200/50 via-brand-300/30 to-transparent"
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Inner breathing bubble */}
        <motion.div
          className="absolute inset-4 bg-gradient-to-br from-cream-100 via-cream-50 to-brand-100 rounded-full shadow-soft-lg"
          animate={{
            scale: [1, 1.08, 1],
            boxShadow: [
              "0 4px 8px -1px rgba(221, 163, 54, 0.1)",
              "0 8px 16px -2px rgba(221, 163, 54, 0.2)",
              "0 4px 8px -1px rgba(221, 163, 54, 0.1)",
            ],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Logo */}
        <div className="absolute inset-0 flex justify-center items-center">
          <motion.img
            src={Logo}
            alt="Loading..."
            className="w-14 h-14 object-contain drop-shadow-sm"
            animate={{
              opacity: [0.8, 1, 0.8],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        {/* Decorative dots */}
        {[0, 1, 2].map((index) => (
          <motion.div
            key={index}
            className="absolute w-2 h-2 bg-brand-400 rounded-full"
            style={{
              top: "50%",
              left: "50%",
            }}
            animate={{
              x: [0, Math.cos((index * 120 * Math.PI) / 180) * 45],
              y: [0, Math.sin((index * 120 * Math.PI) / 180) * 45],
              opacity: [0, 1, 0],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: index * 0.2,
              ease: "easeOut",
            }}
          />
        ))}
      </div>
    </div>
  );
};
