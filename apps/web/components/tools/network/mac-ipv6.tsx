"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function macToIpv6(mac: string): string {
  const cleaned = mac.replace(/[:\-\.]/g, "").toLowerCase();
  if (cleaned.length !== 12) throw new Error("Invalid MAC address");
  const bytes = [];
  for (let i = 0; i < 12; i += 2) bytes.push(parseInt(cleaned.slice(i, i + 2), 16));
  // Flip U/L bit
  bytes[0] ^= 0x02;
  // Insert FF:FE in the middle
  const eui64 = [bytes[0], bytes[1], bytes[2], 0xff, 0xfe, bytes[3], bytes[4], bytes[5]];
  const hex = eui64.map((b) => b.toString(16).padStart(2, "0"));
  const groups = [];
  for (let i = 0; i < 8; i += 2) groups.push(hex[i] + hex[i + 1]);
  return `fe80::${groups.join(":")}`;
}

export default function MacIpv6Tool() {
  const [input, setInput] = useState("08:00:27:4e:66:a1");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const convert = () => { setError(""); try { setOutput(macToIpv6(input)); } catch (e: any) { setError(e.message); } };

  return (
    <ToolShell title="MAC to IPv6 Link-Local" description="Convert MAC address to IPv6 link-local using EUI-64" icon={<ArrowLeftRight className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <Input className="font-mono flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder="08:00:27:4e:66:a1" />
          <Button onClick={convert}>Convert</Button>
        </div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="IPv6 Link-Local">
          <div className="flex items-center justify-between">
            <span className="font-mono text-green-400">{output}</span>
            <CopyButton value={output} />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
