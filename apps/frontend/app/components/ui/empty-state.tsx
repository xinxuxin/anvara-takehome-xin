import { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

/**
 * Reusable empty state component with customizable icon, title, description, and action
 * Used to display helpful messages when lists are empty
 */
export function EmptyState({ icon = '📭', title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-[--color-border] bg-gray-50/50 p-12 text-center">
      <div className="mb-4 text-5xl">{icon}</div>
      <h3 className="mb-2 text-lg font-semibold text-[--color-foreground]">{title}</h3>
      {description && (
        <p className="mx-auto mb-6 max-w-sm text-sm text-[--color-muted]">{description}</p>
      )}
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  );
}
