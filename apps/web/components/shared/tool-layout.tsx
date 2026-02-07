"use client";

import React from "react";
import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_META, type ToolDefinition } from "@/lib/registry/types";
import { useAppStore } from "@/lib/stores/app-store";

interface ToolLayoutProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  const { favorites, toggleFavorite, addRecent } = useAppStore();
  const isFavorite = favorites.includes(tool.id);
  const meta = CATEGORY_META[tool.category];

  React.useEffect(() => {
    addRecent(tool.id);
  }, [tool.id, addRecent]);

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          ~
        </Link>
        <span>/</span>
        <Link
          href={`/tools/${tool.category}`}
          className="hover:text-foreground transition-colors"
        >
          {meta.label}
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{tool.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-mono font-bold tracking-tight">{tool.name}</h1>
            {tool.isAI && (
              <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20">
                <Sparkles className="h-3 w-3 mr-1" />
                AI
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground font-sans">{tool.description}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="flex-shrink-0"
          onClick={() => toggleFavorite(tool.id)}
        >
          <Heart
            className={cn(
              "h-5 w-5 transition-all",
              isFavorite
                ? "fill-pink-500 text-pink-500"
                : "text-muted-foreground hover:text-pink-500"
            )}
          />
        </Button>
      </div>

      {/* Tool content */}
      <div className="surface rounded-lg p-6">{children}</div>
    </div>
  );
}
