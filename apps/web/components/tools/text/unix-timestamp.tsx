"use client";

import { useState, useEffect } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function detectUnit(ts: number): "s" | "ms" | "ns" {
  if (ts > 1e15) return "ns";
  if (ts > 1e12) return "ms";
  return "s";
}

function toMs(ts: number, unit: string): number {
  if (unit === "ns") return ts / 1e6;
  if (unit === "s") return ts * 1000;
  return ts;
}

export default function UnixTimestampTool() {
  const [now, setNow] = useState(Date.now());
  const [input, setInput] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [result, setResult] = useState<{ date: Date; unit: string } | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fromTimestamp = () => {
    const ts = Number(input);
    if (isNaN(ts)) return;
    const unit = detectUnit(ts);
    const ms = toMs(ts, unit);
    setResult({ date: new Date(ms), unit });
  };

  const fromDate = () => {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return;
    setResult({ date: d, unit: "auto" });
  };

  const currentDate = new Date(now);

  return (
    <ToolShell title="Unix Timestamp Converter" description="Convert between Unix timestamps and dates with auto-detection" icon={<Clock className="h-6 w-6" />}>
      <ToolCard title="Current Time">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-mono font-bold text-green-400">{Math.floor(now / 1000)}</div>
            <div className="text-xs text-muted-foreground">Seconds</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-mono font-bold text-green-400">{now}</div>
            <div className="text-xs text-muted-foreground">Milliseconds</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-mono">{currentDate.toISOString()}</div>
            <div className="text-xs text-muted-foreground">ISO 8601</div>
          </div>
        </div>
        <div className="flex justify-center mt-2 gap-2">
          <CopyButton value={String(Math.floor(now / 1000))} label="Copy (s)" variant="outline" size="sm" />
          <CopyButton value={String(now)} label="Copy (ms)" variant="outline" size="sm" />
        </div>
      </ToolCard>

      <ToolCard title="Timestamp to Date">
        <div className="flex gap-2">
          <Input className="font-mono flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder="1704067200" />
          <Button onClick={fromTimestamp}>Convert</Button>
        </div>
      </ToolCard>

      <ToolCard title="Date to Timestamp">
        <div className="flex gap-2">
          <Input className="font-mono flex-1" type="datetime-local" value={dateInput} onChange={(e) => setDateInput(e.target.value)} />
          <Button onClick={fromDate}>Convert</Button>
        </div>
      </ToolCard>

      {result && (
        <ToolCard title="Result">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Local</div>
              <div className="font-mono text-sm">{result.date.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">UTC</div>
              <div className="font-mono text-sm">{result.date.toUTCString()}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">ISO 8601</div>
              <div className="font-mono text-sm">{result.date.toISOString()}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Unix (seconds)</div>
              <div className="font-mono text-sm">{Math.floor(result.date.getTime() / 1000)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Unix (milliseconds)</div>
              <div className="font-mono text-sm">{result.date.getTime()}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Relative</div>
              <div className="font-mono text-sm">{formatRelative(result.date)}</div>
            </div>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}

function formatRelative(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const abs = Math.abs(diff);
  const suffix = diff > 0 ? "ago" : "from now";
  if (abs < 60000) return `${Math.floor(abs / 1000)} seconds ${suffix}`;
  if (abs < 3600000) return `${Math.floor(abs / 60000)} minutes ${suffix}`;
  if (abs < 86400000) return `${Math.floor(abs / 3600000)} hours ${suffix}`;
  return `${Math.floor(abs / 86400000)} days ${suffix}`;
}
