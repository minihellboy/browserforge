import { ToolDefinition, ToolCategory, ToolRegistry } from "./types";
import { hashTools } from "./hash-tools";
import { uuidTools } from "./uuid-tools";
import { plotTools } from "./plot-tools";
import { mathTools } from "./math-tools";
import { statsTools } from "./stats-tools";
import { allTools as mainTools } from "./tools";
import { allAiDevTools } from "./ai-tools";

const allTools: ToolDefinition[] = [
  ...hashTools,
  ...uuidTools,
  ...mainTools,
  ...allAiDevTools,
  ...plotTools,
  ...mathTools,
  ...statsTools,
];

// Deduplicate by id (in case some tools appear in multiple registries)
const seen = new Set<string>();
const dedupedTools: ToolDefinition[] = [];
for (const tool of allTools) {
  if (!seen.has(tool.id)) {
    seen.add(tool.id);
    dedupedTools.push(tool);
  }
}

export const registry: ToolRegistry = {
  tools: dedupedTools,

  getToolById(id: string): ToolDefinition | undefined {
    return dedupedTools.find((t) => t.id === id);
  },

  getToolsByCategory(category: ToolCategory): ToolDefinition[] {
    return dedupedTools.filter((t) => t.category === category);
  },

  searchTools(query: string): ToolDefinition[] {
    const q = query.toLowerCase();
    return dedupedTools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.includes(q))
    );
  },
};

export { hashTools, uuidTools, plotTools, mathTools, statsTools };
export type { ToolDefinition, ToolCategory, ToolRegistry };
