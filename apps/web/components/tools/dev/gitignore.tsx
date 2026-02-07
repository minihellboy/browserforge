"use client";
import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { GitBranch } from "lucide-react";

const TEMPLATES: Record<string, string> = {
  Node: "node_modules/\nnpm-debug.log*\n.env\n.env.local\ndist/\nbuild/\n.DS_Store\n*.tgz\ncoverage/\n.nyc_output/",
  Python: "__pycache__/\n*.py[cod]\n*$py.class\n*.so\n.Python\nbuild/\ndist/\n*.egg-info/\n.env\nvenv/\n.venv/\n*.egg\n.mypy_cache/",
  Java: "*.class\n*.jar\n*.war\n*.ear\ntarget/\n.settings/\n.classpath\n.project\nbuild/\n.gradle/\nout/",
  Go: "*.exe\n*.exe~\n*.dll\n*.so\n*.dylib\n*.test\n*.out\ngo.work\nvendor/",
  Rust: "target/\nCargo.lock\n**/*.rs.bk",
  Ruby: "*.gem\n*.rbc\n.bundle/\nvendor/bundle\nlog/*.log\ntmp/\n.env",
  macOS: ".DS_Store\n.AppleDouble\n.LSOverride\nIcon\r\r\n._*\n.Spotlight-V100\n.Trashes",
  Windows: "Thumbs.db\nehthumbs.db\nDesktop.ini\n$RECYCLE.BIN/\n*.lnk",
  Linux: "*~\n.fuse_hidden*\n.directory\n.Trash-*\n.nfs*",
  JetBrains: ".idea/\n*.iml\n*.iws\n*.ipr\nout/\n.idea_modules/",
  VSCode: ".vscode/*\n!.vscode/settings.json\n!.vscode/tasks.json\n!.vscode/launch.json\n!.vscode/extensions.json\n*.code-workspace",
  React: "node_modules/\nbuild/\n.env.local\n.env.development.local\n.env.test.local\n.env.production.local\nnpm-debug.log*\ncoverage/",
  NextJS: ".next/\nout/\nnode_modules/\n.env*.local\nnpm-debug.log*\n.vercel",
  Docker: "Dockerfile\n.dockerignore\ndocker-compose*.yml",
};

export default function GitignoreTool() {
  const [selected, setSelected] = useState<string[]>(["Node", "macOS"]);

  const toggle = (name: string) => {
    setSelected((prev) => prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]);
  };

  const output = useMemo(() => {
    return selected.map((name) => `# ${name}\n${TEMPLATES[name]}`).join("\n\n");
  }, [selected]);

  return (
    <ToolShell title=".gitignore Generator" description="Generate .gitignore files from templates" icon={<GitBranch className="h-6 w-6" />}>
      <ToolCard title="Select Templates">
        <div className="flex flex-wrap gap-2">
          {Object.keys(TEMPLATES).map((name) => (
            <button key={name} onClick={() => toggle(name)} className={`px-3 py-1.5 rounded-lg text-sm transition-all ${selected.includes(name) ? "bg-green-500/20 text-green-400 border border-green-500/40" : "bg-secondary text-muted-foreground border border-transparent"}`}>{name}</button>
          ))}
        </div>
      </ToolCard>
      {output && (
        <ToolCard title=".gitignore">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap max-h-[400px] overflow-auto">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
