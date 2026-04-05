"use client";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      {icon && (
        <div className="mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-warm-900 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-warm-700/70 mb-4 max-w-xs">{description}</p>
      )}
      {action}
    </div>
  );
}
