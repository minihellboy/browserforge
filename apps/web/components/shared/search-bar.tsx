"use client";

import React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/stores/app-store";

interface SearchBarProps {
  large?: boolean;
  autoFocus?: boolean;
}

export function SearchBar({ large }: SearchBarProps) {
  const { setCommandPaletteOpen } = useAppStore();

  return (
    <button
      onClick={() => setCommandPaletteOpen(true)}
      className={cn(
        "w-full flex items-center gap-2 rounded-lg bg-[hsl(var(--surface-1))] border border-border text-muted-foreground hover:border-green-500/30 hover:text-foreground transition-all",
        large ? "h-14 px-5" : "h-10 px-3"
      )}
    >
      <Search className={cn("shrink-0", large ? "h-5 w-5" : "h-4 w-4")} />
      <span className={cn("font-mono flex-1 text-left", large ? "text-sm" : "text-xs")}>
        Search tools...
      </span>
      <kbd className="hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-border bg-[hsl(var(--surface-2))] px-1.5 font-mono text-[10px] text-muted-foreground">
        <span>&#8984;</span>K
      </kbd>
    </button>
  );
}
