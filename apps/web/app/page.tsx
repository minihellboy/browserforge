"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  Globe,
  Fingerprint,
  FileText,
  ImageIcon,
  ArrowLeftRight,
  ArrowRight,
  Type,
  Code2,
  Sparkles,
  Calculator,
  TrendingUp,
  BarChart4,
  Lock,
  Zap,
  Cpu,
} from "lucide-react";
import { ToolCard } from "@/components/shared/tool-card";
import { CategoryFilter } from "@/components/shared/category-filter";
import { ToolCategory, CATEGORY_META } from "@/lib/registry/types";
import { allTools, getToolsByCategory, getToolCount, getCategoryCount } from "@/lib/registry/tools";
import { useAppStore } from "@/lib/stores/app-store";
import { Logo } from "@/components/shared/logo";

const CATEGORY_ICONS: Record<ToolCategory, React.ElementType> = {
  [ToolCategory.HASH]: ShieldCheck,
  [ToolCategory.NETWORK]: Globe,
  [ToolCategory.UUID]: Fingerprint,
  [ToolCategory.PDF]: FileText,
  [ToolCategory.IMAGE]: ImageIcon,
  [ToolCategory.DATA]: ArrowLeftRight,
  [ToolCategory.TEXT]: Type,
  [ToolCategory.DEV]: Code2,
  [ToolCategory.AI]: Sparkles,
  [ToolCategory.MATH]: Calculator,
  [ToolCategory.STATS]: TrendingUp,
  [ToolCategory.PLOT]: BarChart4,
};

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | "all">("all");
  const { setCommandPaletteOpen } = useAppStore();

  const filteredTools = useMemo(() => {
    if (selectedCategory === "all") return allTools.slice(0, 24);
    return getToolsByCategory(selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="pt-12 pb-2 text-center space-y-6">
        <div className="flex justify-center mb-2">
          <Logo size={64} className="text-foreground" />
        </div>
        <h1 className="font-pixel text-5xl sm:text-6xl md:text-7xl tracking-tight">
          Browser<span className="gradient-text">Forge</span>
        </h1>
        <p className="text-lg text-muted-foreground font-sans max-w-xl mx-auto leading-relaxed">
          {getToolCount()}+ privacy-first tools across {getCategoryCount()} categories.
          Everything runs locally in your browser.
        </p>

        {/* Feature pills */}
        <div className="flex items-center justify-center gap-3 flex-wrap text-xs font-mono text-muted-foreground">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[hsl(var(--surface-1))] border border-border">
            <Lock className="h-3 w-3 text-green-400" />
            No servers
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[hsl(var(--surface-1))] border border-border">
            <Zap className="h-3 w-3 text-amber-400" />
            No uploads
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[hsl(var(--surface-1))] border border-border">
            <Cpu className="h-3 w-3 text-cyan-400" />
            100% client-side
          </span>
        </div>
      </section>

      {/* Search trigger */}
      <section className="flex justify-center -mt-6">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex items-center gap-3 h-12 w-full max-w-lg px-4 rounded-lg bg-[hsl(var(--surface-1))] border border-border text-muted-foreground hover:border-green-500/30 hover:text-foreground transition-all group"
        >
          <Search className="h-4 w-4 shrink-0 group-hover:text-green-400 transition-colors" />
          <span className="font-mono text-sm flex-1 text-left">Search {getToolCount()}+ tools...</span>
          <kbd className="hidden sm:inline-flex h-6 items-center gap-0.5 rounded border border-border bg-[hsl(var(--surface-2))] px-2 font-mono text-xs text-muted-foreground">
            <span>&#8984;</span>K
          </kbd>
        </button>
      </section>

      {/* Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="terminal-label">// CATEGORIES</p>
          <Link
            href="/tools"
            className="text-xs font-mono text-muted-foreground hover:text-green-400 transition-colors flex items-center gap-1"
          >
            View all tools <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {Object.values(ToolCategory).map((category) => {
            const meta = CATEGORY_META[category];
            const Icon = CATEGORY_ICONS[category];
            const count = getToolsByCategory(category).length;

            return (
              <Link key={category} href={`/tools/${category}`}>
                <div className="group surface rounded-lg p-3 flex items-center gap-3 cursor-pointer hover:bg-[hsl(var(--surface-2))] hover:border-l-2 hover:border-l-green-500 transition-all">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[hsl(var(--surface-2))] shrink-0">
                    <Icon className={`h-4 w-4 ${meta.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-mono text-sm font-medium group-hover:text-green-400 transition-colors truncate">
                      {meta.label}
                    </h3>
                    <p className="text-xs text-muted-foreground">{count} tools</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Tools */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="terminal-label">// FEATURED TOOLS</p>
          {selectedCategory !== "all" && (
            <Link
              href={`/tools/${selectedCategory}`}
              className="text-sm text-green-400 hover:text-green-300 flex items-center gap-1 font-mono transition-colors"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>

        {selectedCategory === "all" && (
          <div className="text-center pt-4">
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm text-green-400 hover:text-green-300 bg-green-500/5 hover:bg-green-500/10 border border-green-500/10 hover:border-green-500/20 transition-all"
            >
              Browse all {getToolCount()} tools
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="pt-2 pb-8 text-center border-t border-border">
        <p className="font-mono text-xs text-muted-foreground mt-4">
          All tools run locally in your browser. Your data never leaves your machine.
        </p>
      </footer>
    </div>
  );
}
