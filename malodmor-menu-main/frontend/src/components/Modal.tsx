import { type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 backdrop-warm z-40 flex justify-center items-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-soft-2xl w-full max-w-lg overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative bg-gradient-to-r from-espresso-800 to-espresso-900 px-6 py-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-cream-100">{title}</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-cream-300 hover:text-cream-100 hover:bg-white/10 transition-all duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-400 via-brand-500 to-brand-400" />
        </div>

        {/* Content */}
        <div className="bg-gradient-to-b from-cream-50 to-white">{children}</div>
      </div>
    </div>
  );
};
