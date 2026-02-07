"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function parseCIDR(cidr: string) {
  const [ip, prefixStr] = cidr.trim().split("/");
  const prefix = parseInt(prefixStr, 10);
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) throw new Error("Invalid IPv4 address");
  if (isNaN(prefix) || prefix < 0 || prefix > 32) throw new Error("Invalid prefix length");

  const ipInt = (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3];
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | ~mask) >>> 0;
  const firstHost = prefix >= 31 ? network : (network + 1) >>> 0;
  const lastHost = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
  const totalHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.pow(2, 32 - prefix) - 2;

  const toIp = (n: number) => `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;

  return {
    ip: toIp(ipInt >>> 0),
    network: toIp(network),
    broadcast: toIp(broadcast),
    netmask: toIp(mask),
    wildcard: toIp((~mask) >>> 0),
    firstHost: toIp(firstHost),
    lastHost: toIp(lastHost),
    totalHosts,
    prefix,
    ipClass: parts[0] < 128 ? "A" : parts[0] < 192 ? "B" : parts[0] < 224 ? "C" : parts[0] < 240 ? "D" : "E",
    isPrivate: (parts[0] === 10) || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) || (parts[0] === 192 && parts[1] === 168),
  };
}

export default function CidrParserTool() {
  const [input, setInput] = useState("192.168.1.0/24");
  const [result, setResult] = useState<ReturnType<typeof parseCIDR> | null>(null);
  const [error, setError] = useState("");

  const parse = () => {
    setError("");
    try {
      setResult(parseCIDR(input));
    } catch (e: any) {
      setError(e.message);
      setResult(null);
    }
  };

  return (
    <ToolShell title="CIDR Parser" description="Parse CIDR notation and show network details" icon={<Network className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <Input className="font-mono flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder="192.168.1.0/24" />
          <Button onClick={parse}>Parse</Button>
        </div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {result && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            ["Network", result.network + "/" + result.prefix],
            ["Netmask", result.netmask],
            ["Wildcard", result.wildcard],
            ["Broadcast", result.broadcast],
            ["First Host", result.firstHost],
            ["Last Host", result.lastHost],
            ["Total Hosts", result.totalHosts.toLocaleString()],
            ["IP Class", result.ipClass],
            ["Private", result.isPrivate ? "Yes" : "No"],
          ].map(([label, value]) => (
            <ToolCard key={String(label)}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{label}</span>
                <CopyButton value={String(value)} />
              </div>
              <div className="font-mono text-sm mt-1">{value}</div>
            </ToolCard>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
