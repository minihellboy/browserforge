"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const PERMS = ["r", "w", "x"] as const;
const ROLES = ["Owner", "Group", "Others"] as const;

export default function ChmodTool() {
  const [perms, setPerms] = useState([true, true, false, true, false, false, true, false, false]); // rwxr--r--

  const togglePerm = (idx: number) => {
    const next = [...perms];
    next[idx] = !next[idx];
    setPerms(next);
  };

  const numeric = useMemo(() => {
    let result = "";
    for (let i = 0; i < 3; i++) {
      let val = 0;
      if (perms[i * 3]) val += 4;
      if (perms[i * 3 + 1]) val += 2;
      if (perms[i * 3 + 2]) val += 1;
      result += val;
    }
    return result;
  }, [perms]);

  const symbolic = useMemo(() => {
    return perms.map((p, i) => p ? PERMS[i % 3] : "-").join("");
  }, [perms]);

  const setFromNumeric = (val: string) => {
    if (val.length !== 3 || !val.match(/^[0-7]{3}$/)) return;
    const next: boolean[] = [];
    for (const digit of val) {
      const n = parseInt(digit, 10);
      next.push((n & 4) !== 0, (n & 2) !== 0, (n & 1) !== 0);
    }
    setPerms(next);
  };

  return (
    <ToolShell title="Chmod Calculator" description="Calculate Unix file permissions in numeric and symbolic notation" icon={<Settings className="h-6 w-6" />}>
      <ToolCard title="Numeric Input">
        <div className="flex gap-2 items-center">
          <input className="w-24 bg-secondary rounded px-3 py-2 text-lg font-mono text-center" value={numeric} onChange={(e) => setFromNumeric(e.target.value)} maxLength={3} />
          <CopyButton value={numeric} />
        </div>
      </ToolCard>

      <ToolCard title="Permissions Grid">
        <div className="grid grid-cols-4 gap-2 text-center">
          <div />
          {PERMS.map((p) => (
            <div key={p} className="text-sm font-medium uppercase text-muted-foreground">{p === "r" ? "Read" : p === "w" ? "Write" : "Execute"}</div>
          ))}
          {ROLES.map((role, ri) => (
            <>
              <div key={role} className="text-sm font-medium text-right pr-2">{role}</div>
              {PERMS.map((_, pi) => {
                const idx = ri * 3 + pi;
                return (
                  <button key={idx} onClick={() => togglePerm(idx)} className={cn("h-10 rounded-lg transition-all", perms[idx] ? "bg-green-500/20 border border-green-500/40 text-green-400" : "bg-secondary border border-border text-muted-foreground")}>
                    {perms[idx] ? PERMS[pi] : "-"}
                  </button>
                );
              })}
            </>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Result">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-muted-foreground">Numeric</div>
            <div className="text-2xl font-mono font-bold text-green-400">{numeric}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Symbolic</div>
            <div className="text-2xl font-mono font-bold">{symbolic}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Command</div>
            <div className="font-mono text-sm">chmod {numeric} filename</div>
          </div>
          <CopyButton value={`chmod ${numeric} filename`} />
        </div>
      </ToolCard>
    </ToolShell>
  );
}
