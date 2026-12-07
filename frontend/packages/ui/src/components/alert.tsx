import * as React from "react";
import { cn } from "../lib/cn";

const tones = {
  info: "border-sky-200 bg-sky-50 text-sky-900",
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  error: "border-red-200 bg-red-50 text-red-900",
} as const;

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: keyof typeof tones;
  title?: string;
}

export function Alert({ tone = "info", title, className, children, ...props }: AlertProps) {
  return (
    <div role="status" className={cn("rounded-lg border px-4 py-3 text-sm", tones[tone], className)} {...props}>
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <div className="mt-1 [&_p]:leading-relaxed">{children}</div> : null}
    </div>
  );
}
