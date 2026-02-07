"use client";

import React from "react";
import { useParams } from "next/navigation";
import {
  ShieldCheck,
  Globe,
  Fingerprint,
  FileText,
  ImageIcon,
  ArrowLeftRight,
  Type,
  Code2,
  Sparkles,
  Calculator,
  TrendingUp,
  BarChart4,
} from "lucide-react";
import { ToolCard } from "@/components/shared/tool-card";
import { ToolCategory, CATEGORY_META } from "@/lib/registry/types";
import { getToolsByCategory } from "@/lib/registry/tools";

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

export default function CategoryPage() {
  const params = useParams();
  const category = params.category as ToolCategory;
  const meta = CATEGORY_META[category];
  const tools = getToolsByCategory(category);
  const Icon = CATEGORY_ICONS[category];

  if (!meta) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-mono font-bold">Category not found</h1>
        <p className="text-muted-foreground mt-2 font-mono text-sm">
          The category you are looking for does not exist.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[hsl(var(--surface-2))] border border-border">
          {Icon && <Icon className={`h-6 w-6 ${meta.color}`} />}
        </div>
        <div>
          <h1 className="text-2xl font-mono font-bold tracking-tight">{meta.label}</h1>
          <p className="text-sm text-muted-foreground font-sans">{meta.description}</p>
          <p className="text-xs text-muted-foreground font-mono mt-0.5">
            {tools.length} tools available
          </p>
        </div>
      </div>

      {/* Tools grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </div>
  );
}
