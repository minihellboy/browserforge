"use client";
import { useState, useRef } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Webhook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface RequestLog {
  id: string;
  method: string;
  url: string;
  status: number;
  time: number;
  headers: Record<string, string>;
  body: string;
  timestamp: Date;
}

export default function WebhookTestTool() {
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState("GET");
  const [headers, setHeaders] = useState("Content-Type: application/json");
  const [body, setBody] = useState('{"test": true}');
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!url) return;
    setLoading(true);
    const start = Date.now();
    try {
      const headerObj: Record<string, string> = {};
      headers.split("\n").filter(Boolean).forEach((h) => {
        const [k, ...v] = h.split(":");
        if (k) headerObj[k.trim()] = v.join(":").trim();
      });
      const res = await fetch(url, {
        method,
        headers: headerObj,
        body: ["POST", "PUT", "PATCH"].includes(method) ? body : undefined,
      });
      const responseBody = await res.text();
      const responseHeaders: Record<string, string> = {};
      res.headers.forEach((v, k) => { responseHeaders[k] = v; });

      setLogs((prev) => [{
        id: crypto.randomUUID(),
        method, url, status: res.status, time: Date.now() - start,
        headers: responseHeaders, body: responseBody, timestamp: new Date(),
      }, ...prev].slice(0, 20));
    } catch (e: any) {
      setLogs((prev) => [{
        id: crypto.randomUUID(),
        method, url, status: 0, time: Date.now() - start,
        headers: {}, body: `Error: ${e.message}`, timestamp: new Date(),
      }, ...prev].slice(0, 20));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolShell title="Webhook Tester" description="Send HTTP requests and inspect responses" icon={<Webhook className="h-6 w-6" />}>
      <ToolCard title="Request">
        <div className="space-y-3">
          <div className="flex gap-2">
            <select className="bg-secondary rounded px-2 py-1.5 text-sm" value={method} onChange={(e) => setMethod(e.target.value)}>
              {["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].map((m) => <option key={m}>{m}</option>)}
            </select>
            <Input className="flex-1 font-mono" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://httpbin.org/post" />
            <Button onClick={send} disabled={loading}>{loading ? "Sending..." : "Send"}</Button>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Headers (one per line)</label>
            <textarea className="w-full min-h-[60px] bg-secondary rounded p-2 font-mono text-sm" value={headers} onChange={(e) => setHeaders(e.target.value)} />
          </div>
          {["POST", "PUT", "PATCH"].includes(method) && (
            <div>
              <label className="text-xs text-muted-foreground">Body</label>
              <textarea className="w-full min-h-[80px] bg-secondary rounded p-2 font-mono text-sm" value={body} onChange={(e) => setBody(e.target.value)} />
            </div>
          )}
        </div>
      </ToolCard>
      {logs.length > 0 && (
        <ToolCard title={`Response Log (${logs.length})`}>
          <div className="space-y-3 max-h-[500px] overflow-auto">
            {logs.map((log) => (
              <div key={log.id} className="glass rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold">{log.method}</span>
                    <span className={`font-mono text-sm font-bold ${log.status >= 200 && log.status < 300 ? "text-green-400" : log.status >= 400 ? "text-red-400" : "text-yellow-400"}`}>{log.status || "ERR"}</span>
                    <span className="text-xs text-muted-foreground">{log.time}ms</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{log.timestamp.toLocaleTimeString()}</span>
                </div>
                <pre className="font-mono text-xs whitespace-pre-wrap break-all max-h-[200px] overflow-auto">{log.body.slice(0, 2000)}</pre>
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
