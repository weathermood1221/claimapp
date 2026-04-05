"use client";

interface AmountDisplayProps {
  amount: number;
  size?: "sm" | "md" | "lg";
}

export default function AmountDisplay({ amount, size = "md" }: AmountDisplayProps) {
  const formatted = amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const sizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl",
  };

  return (
    <span className={`font-semibold text-warm-900 ${sizeClasses[size]}`}>
      <span className="text-pink-400">RM</span> {formatted}
    </span>
  );
}
