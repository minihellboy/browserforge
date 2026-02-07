"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ReverseIpTool() {
  const [ip, setIp] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookup = async () => {
    if (!ip) return;
    setLoading(true); setError("");
    try {
      const reversed = ip.split(".").reverse().join(".");
      const res = await fetch(`https://dns.google/resolve?name=${reversed}.in-addr.arpa&type=PTR`);
      const data = await res.json();
      if (data.Answer) {
        setResult(data.Answer.map((a: any) => a.data).join("\n"));
      } else {
        setResult("No PTR records found");
      }
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <ToolShell title="Reverse IP Lookup" description="Find hostnames associated with an IP address" icon={<RotateCcw className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <Input className="font-mono flex-1" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="8.8.8.8" />
          <Button onClick={lookup} disabled={loading}>{loading ? "Looking up..." : "Lookup"}</Button>
        </div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {result && (
        <ToolCard title="PTR Records">
          <div className="flex justify-end mb-2"><CopyButton value={result} /></div>
          <pre className="font-mono text-sm text-green-400">{result}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
