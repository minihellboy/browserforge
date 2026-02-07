"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ipv6ToMac(ipv6: string): string {
  const expanded = expandIPv6(ipv6);
  const parts = expanded.split(":");
  const last4 = parts.slice(4).join("");
  if (last4.length < 16) throw new Error("Need full IPv6 address");
  const eui64 = last4.slice(0, 16);
  let byte0 = parseInt(eui64.slice(0, 2), 16);
  byte0 ^= 0x02; // flip U/L bit
  const mac = [
    byte0.toString(16).padStart(2, "0"),
    eui64.slice(2, 4),
    eui64.slice(4, 6),
    eui64.slice(10, 12),
    eui64.slice(12, 14),
    eui64.slice(14, 16),
  ];
  return mac.join(":").toUpperCase();
}

function expandIPv6(ip: string): string {
  if (ip.includes("::")) {
    const [left, right] = ip.split("::");
    const leftParts = left ? left.split(":") : [];
    const rightParts = right ? right.split(":") : [];
    const missing = 8 - leftParts.length - rightParts.length;
    return [...leftParts, ...Array(missing).fill("0000"), ...rightParts].map((p) => p.padStart(4, "0")).join(":");
  }
  return ip.split(":").map((p) => p.padStart(4, "0")).join(":");
}

export default function Ipv6MacTool() {
  const [input, setInput] = useState("fe80::a00:27ff:fe4e:66a1");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const convert = () => {
    setError("");
    try { setOutput(ipv6ToMac(input)); } catch (e: any) { setError(e.message); }
  };

  return (
    <ToolShell title="IPv6 to MAC Converter" description="Extract MAC address from IPv6 link-local address (EUI-64)" icon={<ArrowLeftRight className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <Input className="font-mono flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder="fe80::a00:27ff:fe4e:66a1" />
          <Button onClick={convert}>Convert</Button>
        </div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="MAC Address">
          <div className="flex items-center justify-between">
            <span className="text-xl font-mono text-green-400">{output}</span>
            <CopyButton value={output} />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
