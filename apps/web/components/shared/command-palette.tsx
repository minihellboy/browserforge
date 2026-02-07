"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";
import * as LucideIcons from "lucide-react";
import Fuse from "fuse.js";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { allTools } from "@/lib/registry/tools";
import { CATEGORY_META, ToolCategory } from "@/lib/registry/types";
import type { ToolDefinition } from "@/lib/registry/types";
import { useAppStore } from "@/lib/stores/app-store";

export function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen, recents } = useAppStore();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const fuse = useMemo(
    () =>
      new Fuse(allTools, {
        keys: [
          { name: "name", weight: 0.4 },
          { name: "description", weight: 0.3 },
          { name: "tags", weight: 0.2 },
          { name: "category", weight: 0.1 },
        ],
        threshold: 0.4,
        includeScore: true,
      }),
    []
  );

  const results: ToolDefinition[] = useMemo(() => {
    if (!query.trim()) return [];
    return fuse.search(query).slice(0, 12).map((r) => r.item);
  }, [query, fuse]);

  const recentTools = useMemo(() => {
    if (query.trim()) return [];
    return recents
      .map((id) => allTools.find((t) => t.id === id))
      .filter(Boolean)
      .slice(0, 5) as ToolDefinition[];
  }, [query, recents]);

  const categories = useMemo(() => {
    if (query.trim()) return [];
    return Object.values(ToolCategory).slice(0, 6);
  }, [query]);

  const displayItems = results.length > 0 ? results : recentTools;

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [results, recentTools]);

  // Global Cmd+K listener
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  // Focus input when opened
  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [commandPaletteOpen]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selected = listRef.current.querySelector("[data-selected='true']");
      selected?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const navigate = useCallback(
    (tool: ToolDefinition) => {
      router.push(`/tools/${tool.category}/${tool.id}`);
      setCommandPaletteOpen(false);
      setQuery("");
    },
    [router, setCommandPaletteOpen]
  );

  const navigateCategory = useCallback(
    (category: ToolCategory) => {
      router.push(`/tools/${category}`);
      setCommandPaletteOpen(false);
      setQuery("");
    },
    [router, setCommandPaletteOpen]
  );

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, displayItems.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && displayItems[selectedIndex]) {
      navigate(displayItems[selectedIndex]);
    } else if (e.key === "Escape") {
      setCommandPaletteOpen(false);
    }
  }

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[20vh]"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCommandPaletteOpen(false);
      }}
    >
      <div className="w-full max-w-xl mx-4 bg-[hsl(var(--surface-1))] border border-border rounded-lg shadow-2xl shadow-black/40 overflow-hidden animate-fade-in">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 border-b border-border">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search tools..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 h-12 bg-transparent font-mono text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="hidden sm:inline-flex h-5 items-center rounded border border-border bg-[hsl(var(--surface-2))] px-1.5 font-mono text-[10px] text-muted-foreground">
            esc
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[400px] overflow-y-auto scrollbar-thin p-2">
          {/* Search results or recent tools */}
          {displayItems.length > 0 && (
            <div className="space-y-0.5">
              {!query.trim() && recentTools.length > 0 && (
                <p className="px-3 py-1.5 text-xs font-mono text-muted-foreground uppercase tracking-wider">
                  Recent Tools
                </p>
              )}
              {displayItems.map((tool, index) => {
                const meta = CATEGORY_META[tool.category];
                const IconComponent = (LucideIcons as Record<string, React.ElementType>)[tool.icon] || LucideIcons.Wrench;
                const isSelected = index === selectedIndex;

                return (
                  <button
                    key={tool.id}
                    data-selected={isSelected}
                    onClick={() => navigate(tool)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={cn(
                      "w-full flex items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors",
                      isSelected
                        ? "bg-[hsl(var(--surface-2))] border-l-2 border-green-500"
                        : "border-l-2 border-transparent"
                    )}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[hsl(var(--surface-2))] shrink-0">
                      <IconComponent className={cn("h-4 w-4", meta.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium truncate">
                          {tool.name}
                        </span>
                        {tool.isAI && (
                          <Sparkles className="h-3 w-3 text-purple-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {tool.description}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0 font-mono">
                      {meta.label}
                    </Badge>
                  </button>
                );
              })}
            </div>
          )}

          {/* Empty state: categories */}
          {!query.trim() && recentTools.length === 0 && categories.length > 0 && (
            <div className="space-y-0.5">
              <p className="px-3 py-1.5 text-xs font-mono text-muted-foreground uppercase tracking-wider">
                Categories
              </p>
              {categories.map((category) => {
                const meta = CATEGORY_META[category];
                return (
                  <button
                    key={category}
                    onClick={() => navigateCategory(category)}
                    className="w-full flex items-center gap-3 rounded-md px-3 py-2.5 text-left hover:bg-[hsl(var(--surface-2))] transition-colors"
                  >
                    <span className="font-mono text-sm">{meta.label}</span>
                    <span className="text-xs text-muted-foreground ml-auto">
                      {meta.description}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* No results */}
          {query.trim() && results.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground font-mono">
                No tools found for "{query}"
              </p>
            </div>
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center gap-4 px-4 py-2.5 border-t border-border text-xs text-muted-foreground font-mono">
          <span className="flex items-center gap-1">
            <kbd className="inline-flex h-4 items-center rounded border border-border bg-[hsl(var(--surface-2))] px-1 text-[10px]">
              &#8593;&#8595;
            </kbd>
            Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="inline-flex h-4 items-center rounded border border-border bg-[hsl(var(--surface-2))] px-1 text-[10px]">
              &#8629;
            </kbd>
            Open
          </span>
          <span className="flex items-center gap-1">
            <kbd className="inline-flex h-4 items-center rounded border border-border bg-[hsl(var(--surface-2))] px-1 text-[10px]">
              esc
            </kbd>
            Close
          </span>
        </div>
      </div>
    </div>
  );
}
