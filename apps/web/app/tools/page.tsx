"use client";

import React, { useState, useMemo } from "react";
import { Search, LayoutGrid, List } from "lucide-react";
import * as LucideIcons from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ToolCard } from "@/components/shared/tool-card";
import { CategoryFilter } from "@/components/shared/category-filter";
import { Badge } from "@/components/ui/badge";
import { ToolCategory, CATEGORY_META } from "@/lib/registry/types";
import { allTools } from "@/lib/registry/tools";

export default function AllToolsPage() {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const filteredTools = useMemo(() => {
    let tools = selectedCategory === "all" ? allTools : allTools.filter((t) => t.category === selectedCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      tools = tools.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.includes(q))
      );
    }
    return tools.sort((a, b) => a.name.localeCompare(b.name));
  }, [selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-mono font-bold tracking-tight">All Tools</h1>
        <Badge variant="terminal" className="font-mono">
          {allTools.length}
        </Badge>
      </div>

      {/* Search + View Toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-[hsl(var(--surface-1))] border border-border font-mono text-sm outline-none focus:border-green-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center rounded-lg border border-border bg-[hsl(var(--surface-1))] p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "flex items-center justify-center h-8 w-8 rounded-md transition-colors",
              viewMode === "grid" ? "bg-[hsl(var(--surface-2))] text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn(
              "flex items-center justify-center h-8 w-8 rounded-md transition-colors",
              viewMode === "list" ? "bg-[hsl(var(--surface-2))] text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Category filter */}
      <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />

      {/* Results */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="space-y-1">
          {filteredTools.map((tool) => {
            const meta = CATEGORY_META[tool.category];
            const IconComponent = (LucideIcons as Record<string, React.ElementType>)[tool.icon] || LucideIcons.Wrench;
            return (
              <Link key={tool.id} href={`/tools/${tool.category}/${tool.id}`}>
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[hsl(var(--surface-2))] transition-colors group">
                  <IconComponent className={cn("h-4 w-4 shrink-0", meta.color)} />
                  <span className="font-mono text-sm font-medium group-hover:text-green-400 transition-colors">
                    {tool.name}
                  </span>
                  <span className="text-xs text-muted-foreground truncate flex-1">
                    {tool.description}
                  </span>
                  <Badge variant="outline" className="text-[10px] shrink-0 font-mono">
                    {meta.label}
                  </Badge>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {filteredTools.length === 0 && (
        <div className="text-center py-12">
          <p className="text-sm text-muted-foreground font-mono">
            No tools found matching your criteria.
          </p>
        </div>
      )}
    </div>
  );
}
