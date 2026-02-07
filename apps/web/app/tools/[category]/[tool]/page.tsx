import { allTools } from "@/lib/registry/tools";
import ToolContent from "./tool-content";

export function generateStaticParams() {
  return allTools.map((tool) => ({
    category: tool.category,
    tool: tool.id,
  }));
}

export default function ToolPage({ params }: { params: { category: string; tool: string } }) {
  return <ToolContent toolId={params.tool} />;
}
