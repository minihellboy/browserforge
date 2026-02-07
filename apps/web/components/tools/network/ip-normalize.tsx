"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Network } from "lucide-react";
import { Button } from "@/components/ui/button";

function normalizeIp(input: string): string {
  const lines = input.split("\n").map((l) => l.trim()).filter(Boolean);
  return lines.map((line) => {
    if (line.includes(":")) {
      // IPv6 - expand
      let parts = line.split("/");
      let ip = parts[0];
      let expanded = expandIPv6(ip);
      return parts[1] ? `${expanded}/${parts[1]}` : expanded;
    }
    // IPv4 - normalize
    const parts = line.split("/");
    const ip = parts[0].split(".").map((o) => parseInt(o, 10)).join(".");
    if (parts[1]) {
      const prefix = parseInt(parts[1], 10);
      const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
      const ipInt = ip.split(".").reduce((a: number, o: string) => (a << 8) + parseInt(o, 10), 0) >>> 0;
      const network = (ipInt & mask) >>> 0;
      return `${(network>>>24)&255}.${(network>>>16)&255}.${(network>>>8)&255}.${network&255}/${prefix}`;
    }
    return ip;
  }).join("\n");
}

function expandIPv6(ip: string): string {
  if (ip.includes("::")) {
    const [left, right] = ip.split("::");
    const leftParts = left ? left.split(":") : [];
    const rightParts = right ? right.split(":") : [];
    const missing = 8 - leftParts.length - rightParts.length;
    const middle = Array(missing).fill("0000");
    const all = [...leftParts, ...middle, ...rightParts];
    return all.map((p) => p.padStart(4, "0")).join(":");
  }
  return ip.split(":").map((p) => p.padStart(4, "0")).join(":");
}

export default function IpNormalizeTool() {
  const [input, setInput] = useState("192.168.001.001/24\n10.0.0.5/8\n::1");
  const [output, setOutput] = useState("");
  const normalize = () => { try { setOutput(normalizeIp(input)); } catch (e: any) { setOutput("Error: " + e.message); } };

  return (
    <ToolShell title="IP/CIDR Normalizer" description="Normalize IP addresses and CIDR notations" icon={<Network className="h-6 w-6" />}>
      <ToolCard title="Input (one per line)">
        <textarea className="w-full min-h-[150px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} />
        <Button onClick={normalize} className="mt-2">Normalize</Button>
      </ToolCard>
      {output && (
        <ToolCard title="Normalized">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm text-green-400">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
