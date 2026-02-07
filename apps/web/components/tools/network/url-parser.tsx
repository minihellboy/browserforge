"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Link2 } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function UrlParserTool() {
  const [input, setInput] = useState("https://user:pass@example.com:8080/path/to/page?key=value&foo=bar#section");

  const parsed = useMemo(() => {
    try {
      const url = new URL(input);
      const params = Array.from(url.searchParams.entries());
      return {
        protocol: url.protocol,
        username: url.username,
        password: url.password,
        hostname: url.hostname,
        port: url.port || "(default)",
        pathname: url.pathname,
        search: url.search,
        hash: url.hash,
        origin: url.origin,
        host: url.host,
        params,
        valid: true,
      };
    } catch {
      return { valid: false } as any;
    }
  }, [input]);

  return (
    <ToolShell title="URL Parser" description="Parse URLs into their components" icon={<Link2 className="h-6 w-6" />}>
      <ToolCard>
        <Input className="font-mono" value={input} onChange={(e) => setInput(e.target.value)} placeholder="https://example.com/path?key=value" />
      </ToolCard>
      {parsed.valid ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            ["Protocol", parsed.protocol],
            ["Hostname", parsed.hostname],
            ["Port", parsed.port],
            ["Pathname", parsed.pathname],
            ["Origin", parsed.origin],
            ["Hash", parsed.hash || "(none)"],
            ["Username", parsed.username || "(none)"],
            ["Password", parsed.password || "(none)"],
          ].map(([label, value]) => (
            <ToolCard key={String(label)}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{label}</span>
                <CopyButton value={String(value)} />
              </div>
              <div className="font-mono text-sm mt-1 break-all">{value}</div>
            </ToolCard>
          ))}
          {parsed.params.length > 0 && (
            <ToolCard className="col-span-full">
              <div className="text-sm font-medium text-muted-foreground mb-2">Query Parameters ({parsed.params.length})</div>
              <div className="space-y-1">
                {parsed.params.map(([k, v]: [string, string], i: number) => (
                  <div key={i} className="flex items-center gap-2 font-mono text-sm">
                    <span className="text-green-400">{k}</span>
                    <span className="text-muted-foreground">=</span>
                    <span className="break-all">{v}</span>
                    <CopyButton value={v} />
                  </div>
                ))}
              </div>
            </ToolCard>
          )}
        </div>
      ) : input ? (
        <div className="text-destructive text-sm p-3 glass rounded-lg">Invalid URL</div>
      ) : null}
    </ToolShell>
  );
}
