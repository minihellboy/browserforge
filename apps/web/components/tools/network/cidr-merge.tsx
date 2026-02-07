"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Merge } from "lucide-react";
import { Button } from "@/components/ui/button";

function ipToInt(ip: string): number {
  return ip.split(".").reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
}
function intToIp(n: number): string {
  return `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
}
function parseCidr(cidr: string): [number, number] {
  const [ip, prefix] = cidr.trim().split("/");
  const p = parseInt(prefix, 10);
  const mask = p === 0 ? 0 : (~0 << (32 - p)) >>> 0;
  const start = (ipToInt(ip) & mask) >>> 0;
  const end = (start | ~mask) >>> 0;
  return [start, end];
}
function mergeCidrs(cidrs: string[]): string[] {
  const ranges = cidrs.map(parseCidr).sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [s, e] of ranges) {
    if (merged.length > 0 && s <= merged[merged.length - 1][1] + 1) {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
    } else {
      merged.push([s, e]);
    }
  }
  return merged.map(([s, e]) => {
    const count = e - s + 1;
    const prefix = 32 - Math.log2(count);
    return `${intToIp(s)}/${prefix}`;
  });
}

export default function CidrMergeTool() {
  const [input, setInput] = useState("192.168.1.0/24\n192.168.2.0/24\n192.168.3.0/24");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const merge = () => {
    setError("");
    try {
      const cidrs = input.split("\n").map((l) => l.trim()).filter(Boolean);
      const result = mergeCidrs(cidrs);
      setOutput(result.join("\n"));
    } catch (e: any) { setError(e.message); }
  };

  return (
    <ToolShell title="CIDRs Merger" description="Merge and consolidate CIDR ranges" icon={<Merge className="h-6 w-6" />}>
      <ToolCard title="CIDRs (one per line)">
        <textarea className="w-full min-h-[150px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} />
        <Button onClick={merge} className="mt-2">Merge</Button>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="Merged CIDRs">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm text-green-400">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
