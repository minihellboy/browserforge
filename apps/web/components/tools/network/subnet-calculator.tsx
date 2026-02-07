"use client";

import { useState, useCallback } from "react";
import { Network } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

interface SubnetInfo {
  networkAddress: string;
  broadcastAddress: string;
  subnetMask: string;
  wildcardMask: string;
  firstHost: string;
  lastHost: string;
  hostCount: number;
  cidr: number;
  ipClass: string;
  isPrivate: boolean;
}

function ipToNum(ip: string): number {
  return ip.split(".").reduce((acc, oct) => (acc << 8) + parseInt(oct), 0) >>> 0;
}

function numToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join(".");
}

function calculateSubnet(input: string): SubnetInfo {
  const parts = input.trim().split("/");
  if (parts.length !== 2) throw new Error("Use CIDR notation: e.g., 192.168.1.0/24");

  const ip = parts[0];
  const cidr = parseInt(parts[1]);
  if (isNaN(cidr) || cidr < 0 || cidr > 32) throw new Error("CIDR must be 0-32");

  const octets = ip.split(".");
  if (octets.length !== 4 || octets.some(o => isNaN(parseInt(o)) || parseInt(o) < 0 || parseInt(o) > 255)) {
    throw new Error("Invalid IP address");
  }

  const ipNum = ipToNum(ip);
  const mask = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ipNum & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;

  const hostCount = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.pow(2, 32 - cidr) - 2;
  const firstHost = cidr >= 31 ? network : network + 1;
  const lastHost = cidr >= 31 ? broadcast : broadcast - 1;

  const firstOctet = (ipNum >>> 24) & 255;
  let ipClass = "E";
  if (firstOctet < 128) ipClass = "A";
  else if (firstOctet < 192) ipClass = "B";
  else if (firstOctet < 224) ipClass = "C";
  else if (firstOctet < 240) ipClass = "D";

  const isPrivate = (
    (firstOctet === 10) ||
    (firstOctet === 172 && ((ipNum >>> 16) & 255) >= 16 && ((ipNum >>> 16) & 255) <= 31) ||
    (firstOctet === 192 && ((ipNum >>> 16) & 255) === 168)
  );

  return {
    networkAddress: numToIp(network),
    broadcastAddress: numToIp(broadcast),
    subnetMask: numToIp(mask),
    wildcardMask: numToIp(wildcard),
    firstHost: numToIp(firstHost),
    lastHost: numToIp(lastHost),
    hostCount,
    cidr,
    ipClass,
    isPrivate,
  };
}

export default function SubnetCalculator() {
  const [input, setInput] = useState("192.168.1.0/24");
  const [result, setResult] = useState<SubnetInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = useCallback(() => {
    setError(null);
    try {
      setResult(calculateSubnet(input));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Calculation failed");
      setResult(null);
    }
  }, [input]);

  const rows = result ? [
    { label: "Network Address", value: result.networkAddress },
    { label: "Broadcast Address", value: result.broadcastAddress },
    { label: "Subnet Mask", value: result.subnetMask },
    { label: "Wildcard Mask", value: result.wildcardMask },
    { label: "First Host", value: result.firstHost },
    { label: "Last Host", value: result.lastHost },
    { label: "Usable Hosts", value: result.hostCount.toLocaleString() },
    { label: "CIDR Prefix", value: `/${result.cidr}` },
    { label: "IP Class", value: `Class ${result.ipClass}` },
    { label: "Private", value: result.isPrivate ? "Yes" : "No" },
  ] : [];

  return (
    <ToolShell
      title="Subnet Calculator"
      description="Calculate subnet details from CIDR notation."
      icon={<Network className="h-6 w-6" />}
    >
      <ToolCard>
        <div className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)}
            placeholder="192.168.1.0/24"
            onKeyDown={(e) => e.key === "Enter" && handleCalculate()}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" />
          <button onClick={handleCalculate}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <Network className="h-4 w-4" /> Calculate
          </button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
      {result && (
        <ToolCard title="Subnet Details">
          <div className="space-y-2">
            {rows.map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between p-2 rounded bg-secondary/50">
                <span className="text-sm text-muted-foreground">{label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono">{value}</span>
                  <CopyButton value={String(value)} />
                </div>
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
