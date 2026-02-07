"use client";

import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_META, type ToolDefinition } from "@/lib/registry/types";

interface ToolCardProps {
  tool: ToolDefinition;
  index?: number;
}

export function ToolCard({ tool }: ToolCardProps) {
  const meta = CATEGORY_META[tool.category];
  const IconComponent = (LucideIcons as Record<string, React.ElementType>)[tool.icon] || LucideIcons.Wrench;

  return (
    <Link href={`/tools/${tool.category}/${tool.id}`}>
      <div className="group surface rounded-lg p-4 h-full cursor-pointer hover:bg-[hsl(var(--surface-2))] hover:border-l-2 hover:border-l-green-500 transition-all">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[hsl(var(--surface-2))] shrink-0">
            <IconComponent
              className={cn(
                "h-4 w-4 transition-colors",
                meta.color
              )}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-mono text-sm font-semibold group-hover:text-green-400 transition-colors truncate">
                {tool.name}
              </h3>
              {tool.isAI && (
                <Sparkles className="h-3.5 w-3.5 text-purple-400 shrink-0" />
              )}
            </div>
            <p className="font-sans text-xs text-muted-foreground mt-1 line-clamp-2">
              {tool.description}
            </p>
            {tool.modelSize && (
              <Badge
                variant="outline"
                className="mt-2 text-[10px] px-1.5 py-0 font-mono"
              >
                {tool.modelSize}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
