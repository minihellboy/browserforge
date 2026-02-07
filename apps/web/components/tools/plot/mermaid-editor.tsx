"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/shared/copy-button";
import { GitBranch, Download } from "lucide-react";

const TEMPLATES: Record<string, string> = {
  flowchart: `graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Process A]
    B -->|No| D[Process B]
    C --> E[End]
    D --> E`,
  sequence: `sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob!
    B->>A: Hi Alice!
    A->>B: How are you?
    B-->>A: Great, thanks!`,
  gantt: `gantt
    title Project Timeline
    dateFormat  YYYY-MM-DD
    section Planning
    Research      :a1, 2024-01-01, 10d
    Design        :a2, after a1, 15d
    section Development
    Frontend      :b1, after a2, 20d
    Backend       :b2, after a2, 25d
    section Testing
    QA Testing    :c1, after b2, 10d`,
  er: `erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    PRODUCT ||--o{ LINE_ITEM : "is in"
    USER {
        int id PK
        string name
        string email
    }
    ORDER {
        int id PK
        date created
        string status
    }`,
};

export default function MermaidEditorTool() {
  const [code, setCode] = useState(TEMPLATES.flowchart);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);

  const render = useCallback(async () => {
    setError("");
    try {
      const mermaid = (await import("mermaid")).default;
      mermaid.initialize({
        startOnLoad: false,
        theme: "dark",
        themeVariables: {
          primaryColor: "#10b981",
          primaryTextColor: "#ededed",
          primaryBorderColor: "#272730",
          lineColor: "#777",
          secondaryColor: "#1e1e2e",
          tertiaryColor: "#1e1e2e",
        },
      });

      idRef.current += 1;
      const id = `mermaid-${idRef.current}`;
      const { svg: rendered } = await mermaid.render(id, code);
      setSvg(rendered);
    } catch (e: any) {
      setError(e.message || "Failed to render diagram");
      setSvg("");
    }
  }, [code]);

  useEffect(() => {
    render();
  }, []);

  const exportSvg = useCallback(() => {
    if (!svg) return;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "diagram.svg";
    a.click();
    URL.revokeObjectURL(url);
  }, [svg]);

  return (
    <ToolShell title="Mermaid Editor" description="Create diagrams with Mermaid syntax" icon={<GitBranch className="h-6 w-6" />}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ToolCard title="Mermaid Code">
          <div className="flex flex-wrap gap-2 mb-3">
            {Object.keys(TEMPLATES).map((key) => (
              <button
                key={key}
                onClick={() => setCode(TEMPLATES[key])}
                className="px-3 py-1 text-xs font-mono bg-secondary rounded-lg hover:bg-secondary/80 capitalize"
              >
                {key}
              </button>
            ))}
          </div>
          <textarea
            className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm min-h-[300px]"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
          />
          <div className="flex items-center gap-2">
            <Button onClick={render} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg">Render</Button>
          </div>
          {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
        </ToolCard>

        <ToolCard title="Preview">
          {svg ? (
            <>
              <div className="flex items-center gap-2 mb-3">
                <CopyButton value={svg} label="Copy SVG" size="sm" variant="outline" />
                <Button variant="outline" size="sm" onClick={exportSvg}>
                  <Download className="h-4 w-4 mr-1" />Export SVG
                </Button>
              </div>
              <div
                ref={containerRef}
                className="w-full overflow-auto bg-background/50 rounded-lg p-4 min-h-[300px] flex items-center justify-center [&_svg]:max-w-full"
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            </>
          ) : (
            <div className="min-h-[300px] flex items-center justify-center text-muted-foreground text-sm">
              Click Render to preview the diagram
            </div>
          )}
        </ToolCard>
      </div>
    </ToolShell>
  );
}
