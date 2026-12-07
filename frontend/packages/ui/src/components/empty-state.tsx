import * as React from "react";
import { cn } from "../lib/cn";

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/** Shown instead of fake rows: the platform never invents production data. */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-stone-300 bg-stone-50/60 px-6 py-12 text-center",
        className,
      )}
    >
      <p className="text-sm font-semibold text-stone-800">{title}</p>
      {description ? <p className="max-w-md text-sm text-stone-600">{description}</p> : null}
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}
