"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const RECORD_TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "SRV"];

export default function DnsLookupTool() {
  const [domain, setDomain] = useState("");
  const [recordType, setRecordType] = useState("A");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookup = async () => {
    if (!domain) return;
    setLoading(true);
    setError("");
    setResults([]);
    try {
      const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${recordType}`);
      const data = await response.json();
      if (data.Answer) {
        setResults(data.Answer);
      } else if (data.Authority) {
        setResults(data.Authority);
      } else {
        setError("No records found");
      }
    } catch (e: any) {
      setError("DNS lookup failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolShell title="DNS Lookup" description="Query DNS records using Google DNS API" icon={<Search className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2 flex-wrap">
          <Input className="flex-1 font-mono min-w-[200px]" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" onKeyDown={(e) => e.key === "Enter" && lookup()} />
          <select className="bg-secondary rounded px-2 py-1 text-sm" value={recordType} onChange={(e) => setRecordType(e.target.value)}>
            {RECORD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <Button onClick={lookup} disabled={loading}>{loading ? "Looking up..." : "Lookup"}</Button>
        </div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {results.length > 0 && (
        <ToolCard title={`${recordType} Records (${results.length})`}>
          <div className="space-y-2">
            {results.map((r, i) => (
              <div key={i} className="glass rounded-lg p-3 flex items-center justify-between">
                <div>
                  <div className="font-mono text-sm">{r.name}</div>
                  <div className="font-mono text-sm text-green-400">{r.data}</div>
                  <div className="text-xs text-muted-foreground">TTL: {r.TTL}s | Type: {r.type}</div>
                </div>
                <CopyButton value={r.data} />
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
