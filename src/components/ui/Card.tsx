"use client";

interface CardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export default function Card({ children, onClick, className = "" }: CardProps) {
  const base = "bg-white border border-pink-200 rounded-2xl shadow-sm p-4";
  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={`${base} w-full text-left transition-all duration-200 hover:shadow-md hover:border-pink-300 active:scale-[0.98] ${className}`}
      >
        {children}
      </button>
    );
  }
  return <div className={`${base} ${className}`}>{children}</div>;
}
