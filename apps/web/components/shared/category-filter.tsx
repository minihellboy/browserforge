"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { ToolCategory, CATEGORY_META } from "@/lib/registry/types";
import { getToolsByCategory } from "@/lib/registry/tools";

interface CategoryFilterProps {
  selected: ToolCategory | "all";
  onSelect: (category: ToolCategory | "all") => void;
  className?: string;
}

export function CategoryFilter({
  selected,
  onSelect,
  className,
}: CategoryFilterProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <button
        onClick={() => onSelect("all")}
        className={cn(
          "px-3 py-1.5 rounded-md font-mono text-xs font-medium transition-all duration-200",
          selected === "all"
            ? "bg-green-500/10 text-green-400 border border-green-500/20"
            : "text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--surface-2))] border border-transparent"
        )}
      >
        All
      </button>

      {Object.values(ToolCategory).map((category) => {
        const meta = CATEGORY_META[category];
        const count = getToolsByCategory(category).length;

        return (
          <button
            key={category}
            onClick={() => onSelect(category)}
            className={cn(
              "px-3 py-1.5 rounded-md font-mono text-xs font-medium transition-all duration-200",
              selected === category
                ? "bg-green-500/10 text-green-400 border border-green-500/20"
                : "text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--surface-2))] border border-transparent"
            )}
          >
            <span className="flex items-center gap-1.5">
              {meta.label}
              <span className="opacity-60">{count}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
