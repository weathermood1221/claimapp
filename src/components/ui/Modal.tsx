"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-warm-900/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white border border-pink-200 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {(title || true) && (
          <div className="flex items-center justify-between p-4 border-b border-pink-100">
            <h2 className="text-lg font-semibold text-warm-900">{title}</h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-pink-50 transition-colors"
            >
              <X size={20} className="text-warm-700" />
            </button>
          </div>
        )}
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
