"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface PageHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export default function PageHeader({
  title,
  showBack = false,
  onBack,
  rightAction,
}: PageHeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-pink-200">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        <div className="w-10">
          {showBack && (
            <button
              onClick={onBack || (() => router.back())}
              className="p-1.5 -ml-1.5 rounded-lg hover:bg-pink-50 transition-colors"
            >
              <ChevronLeft size={24} className="text-warm-700" />
            </button>
          )}
        </div>
        <h1 className="text-base font-semibold text-warm-900 truncate">
          {title}
        </h1>
        <div className="w-10 flex justify-end">{rightAction}</div>
      </div>
    </header>
  );
}
