import type { ComponentType } from "react";

export enum ToolCategory {
  HASH = "hash",
  NETWORK = "network",
  UUID = "uuid",
  PDF = "pdf",
  IMAGE = "image",
  DATA = "data",
  TEXT = "text",
  DEV = "dev",
  AI = "ai",
  MATH = "math",
  STATS = "stats",
  PLOT = "plot",
}

export const CATEGORY_META: Record<
  ToolCategory,
  { label: string; description: string; icon: string; color: string }
> = {
  [ToolCategory.HASH]: {
    label: "Hash & Crypto",
    description: "Hashing, encryption, and cryptographic tools",
    icon: "ShieldCheck",
    color: "text-amber-400",
  },
  [ToolCategory.NETWORK]: {
    label: "Network & Web",
    description: "IP, DNS, HTTP, and network utilities",
    icon: "Globe",
    color: "text-blue-400",
  },
  [ToolCategory.UUID]: {
    label: "UUID & IDs",
    description: "UUID generation, validation, and conversion",
    icon: "Fingerprint",
    color: "text-violet-400",
  },
  [ToolCategory.PDF]: {
    label: "PDF Tools",
    description: "PDF manipulation and conversion",
    icon: "FileText",
    color: "text-red-400",
  },
  [ToolCategory.IMAGE]: {
    label: "Image Tools",
    description: "Image optimization, conversion, and generation",
    icon: "ImageIcon",
    color: "text-pink-400",
  },
  [ToolCategory.DATA]: {
    label: "Data Converters",
    description: "Format conversion and data transformation",
    icon: "ArrowLeftRight",
    color: "text-cyan-400",
  },
  [ToolCategory.TEXT]: {
    label: "Text & Code",
    description: "Text manipulation and code utilities",
    icon: "Type",
    color: "text-emerald-400",
  },
  [ToolCategory.DEV]: {
    label: "Developer Tools",
    description: "Developer utilities and helpers",
    icon: "Code2",
    color: "text-orange-400",
  },
  [ToolCategory.AI]: {
    label: "AI-Powered",
    description: "AI and ML tools running in the browser",
    icon: "Sparkles",
    color: "text-purple-400",
  },
  [ToolCategory.MATH]: {
    label: "Math & Science",
    description: "Mathematical calculations and scientific computing",
    icon: "Calculator",
    color: "text-indigo-400",
  },
  [ToolCategory.STATS]: {
    label: "Statistics",
    description: "Statistical analysis and probability calculations",
    icon: "TrendingUp",
    color: "text-teal-400",
  },
  [ToolCategory.PLOT]: {
    label: "Charts & Plots",
    description: "Data visualization, charts, and diagram generation",
    icon: "BarChart4",
    color: "text-rose-400",
  },
};

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  icon: string;
  tags: string[];
  isAI?: boolean;
  modelSize?: string;
  component?: ComponentType;
  metadata?: {
    inputTypes?: string[];
    outputTypes?: string[];
    requiresWebGPU?: boolean;
    requiresCamera?: boolean;
    requiresMicrophone?: boolean;
  };
}

export interface ToolRegistry {
  tools: ToolDefinition[];
  getToolById(id: string): ToolDefinition | undefined;
  getToolsByCategory(category: ToolCategory): ToolDefinition[];
  searchTools(query: string): ToolDefinition[];
}
