"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ipToInt(ip: string): number { return ip.split(".").reduce((a, o) => (a << 8) + parseInt(o, 10), 0) >>> 0; }
function intToIp(n: number): string { return `${(n>>>24)&255}.${(n>>>16)&255}.${(n>>>8)&255}.${n&255}`; }

function rangeToCidrs(startIp: string, endIp: string): string[] {
  let start = ipToInt(startIp);
  const end = ipToInt(endIp);
  const result: string[] = [];
  while (start <= end) {
    let maxBits = 32;
    while (maxBits > 0) {
      const mask = (~0 << (32 - (maxBits - 1))) >>> 0;
      const network = (start & mask) >>> 0;
      if (network !== start) break;
      const broadcast = (start | (~mask >>> 0)) >>> 0;
      if (broadcast > end) break;
      maxBits--;
    }
    result.push(`${intToIp(start)}/${maxBits}`);
    const mask = maxBits === 0 ? 0 : (~0 << (32 - maxBits)) >>> 0;
    start = ((start | (~mask >>> 0)) + 1) >>> 0;
    if (start === 0) break;
  }
  return result;
}

export default function IpRangeCidrTool() {
  const [startIp, setStartIp] = useState("192.168.0.0");
  const [endIp, setEndIp] = useState("192.168.1.255");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const convert = () => {
    setError("");
    try {
      const cidrs = rangeToCidrs(startIp, endIp);
      setOutput(cidrs.join("\n"));
    } catch (e: any) { setError(e.message); }
  };

  return (
    <ToolShell title="IP Range to CIDR" description="Convert IP address ranges to CIDR notation" icon={<ArrowLeftRight className="h-6 w-6" />}>
      <ToolCard title="IP Range">
        <div className="flex gap-2 items-center">
          <Input className="font-mono" value={startIp} onChange={(e) => setStartIp(e.target.value)} placeholder="Start IP" />
          <span className="text-muted-foreground">to</span>
          <Input className="font-mono" value={endIp} onChange={(e) => setEndIp(e.target.value)} placeholder="End IP" />
          <Button onClick={convert}>Convert</Button>
        </div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="CIDRs">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm text-green-400">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
