"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Logo } from "@/components/shared/logo";
import {
  Search,
  Sun,
  Moon,
  Github,
  Menu,
  X,
  ChevronDown,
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
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";
import { ToolCategory, CATEGORY_META } from "@/lib/registry/types";
import { getToolsByCategory } from "@/lib/registry/tools";
import { useAppStore } from "@/lib/stores/app-store";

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

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { setCommandPaletteOpen, mobileMenuOpen, setMobileMenuOpen } = useAppStore();
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-40 w-full h-14 bg-[hsl(var(--surface-1))] border-b border-border">
        <div className="mx-auto max-w-7xl h-full flex items-center gap-4 px-4 md:px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <Logo size={26} className="text-foreground" />
            <span className="font-pixel font-bold text-base tracking-tight">
              Browser<span className="gradient-text">Forge</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1 ml-4">
            <DropdownMenu.Root open={categoriesOpen} onOpenChange={setCategoriesOpen}>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-sm text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--surface-2))] transition-colors">
                  Categories
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", categoriesOpen && "rotate-180")} />
                </button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  sideOffset={8}
                  align="start"
                  className="z-50 w-[600px] bg-[hsl(var(--surface-1))] border border-border rounded-lg shadow-xl shadow-black/20 p-4 animate-fade-in"
                >
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(ToolCategory).map((category) => {
                      const meta = CATEGORY_META[category];
                      const Icon = CATEGORY_ICONS[category];
                      const count = getToolsByCategory(category).length;

                      return (
                        <DropdownMenu.Item key={category} asChild>
                          <Link
                            href={`/tools/${category}`}
                            className="flex items-start gap-3 rounded-md p-3 hover:bg-[hsl(var(--surface-2))] transition-colors outline-none cursor-pointer group"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[hsl(var(--surface-2))] group-hover:bg-[hsl(var(--surface-3))] shrink-0">
                              <Icon className={cn("h-4 w-4", meta.color)} />
                            </div>
                            <div className="min-w-0">
                              <p className="font-mono text-sm font-medium truncate">{meta.label}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {count} tools
                              </p>
                            </div>
                          </Link>
                        </DropdownMenu.Item>
                      );
                    })}
                  </div>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <Link
              href="/tools"
              className="px-3 py-1.5 rounded-md font-mono text-sm text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--surface-2))] transition-colors"
            >
              All Tools
            </Link>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Search trigger */}
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden sm:flex items-center gap-2 h-9 px-3 rounded-md bg-[hsl(var(--surface-2))] border border-border text-sm text-muted-foreground hover:text-foreground hover:border-green-500/30 transition-all w-64"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="font-mono text-xs flex-1 text-left">Search tools...</span>
            <kbd className="hidden lg:inline-flex h-5 items-center gap-0.5 rounded border border-border bg-[hsl(var(--surface-1))] px-1.5 font-mono text-[10px] text-muted-foreground">
              <span>&#8984;</span>K
            </kbd>
          </button>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Mobile search */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="sm:hidden flex items-center justify-center h-9 w-9 rounded-md hover:bg-[hsl(var(--surface-2))] transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex items-center justify-center h-9 w-9 rounded-md hover:bg-[hsl(var(--surface-2))] transition-colors"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </button>

            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center justify-center h-9 w-9 rounded-md hover:bg-[hsl(var(--surface-2))] transition-colors"
            >
              <Github className="h-4 w-4" />
              <span className="sr-only">GitHub</span>
            </a>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex items-center justify-center h-9 w-9 rounded-md hover:bg-[hsl(var(--surface-2))] transition-colors"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-14 z-30 bg-[hsl(var(--surface-1))] border-b border-border shadow-xl shadow-black/20 animate-fade-in">
          <div className="px-4 py-4 space-y-4 max-h-[calc(100vh-3.5rem)] overflow-y-auto scrollbar-thin">
            <div className="space-y-1">
              <p className="terminal-label px-2 mb-2">// CATEGORIES</p>
              {Object.values(ToolCategory).map((category) => {
                const meta = CATEGORY_META[category];
                const Icon = CATEGORY_ICONS[category];
                const count = getToolsByCategory(category).length;

                return (
                  <Link
                    key={category}
                    href={`/tools/${category}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm hover:bg-[hsl(var(--surface-2))] transition-colors"
                  >
                    <Icon className={cn("h-4 w-4", meta.color)} />
                    <span className="font-mono flex-1">{meta.label}</span>
                    <span className="text-xs text-muted-foreground">{count}</span>
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-border pt-3 space-y-1">
              <Link
                href="/tools"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-mono hover:bg-[hsl(var(--surface-2))] transition-colors"
              >
                All Tools
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm hover:bg-[hsl(var(--surface-2))] transition-colors"
              >
                <Github className="h-4 w-4" />
                <span className="font-mono">GitHub</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
