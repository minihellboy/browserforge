"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ToolShellProps {
  title: string;
  description: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ToolShell({ title, description, icon, children, className }: ToolShellProps) {
  return (
    <div className={cn("mx-auto max-w-5xl space-y-6 p-4 md:p-6", className)}>
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          {icon && <div className="text-green-500">{icon}</div>}
          <h1 className="text-2xl font-mono font-bold tracking-tight">{title}</h1>
        </div>
        <p className="text-sm text-muted-foreground font-sans">{description}</p>
      </div>
      <div className="space-y-6">{children}</div>
    </div>
  );
}

interface ToolCardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function ToolCard({ title, children, className }: ToolCardProps) {
  return (
    <div className={cn("surface rounded-lg p-4 md:p-6 space-y-4", className)}>
      {title && <h2 className="text-lg font-mono font-semibold">{title}</h2>}
      {children}
    </div>
  );
}
