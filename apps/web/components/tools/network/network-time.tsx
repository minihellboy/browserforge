"use client";
import { useState, useEffect } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { Clock } from "lucide-react";

export default function NetworkTimeTool() {
  const [localTime, setLocalTime] = useState(new Date());
  const [serverTime, setServerTime] = useState<Date | null>(null);
  const [offset, setOffset] = useState<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setLocalTime(new Date()), 1000);
    // Fetch server time from worldtimeapi
    fetch("https://worldtimeapi.org/api/timezone/Etc/UTC")
      .then((r) => r.json())
      .then((d) => {
        const st = new Date(d.utc_datetime);
        setServerTime(st);
        setOffset(Date.now() - st.getTime());
      })
      .catch(() => setOffset(null));
    return () => clearInterval(interval);
  }, []);

  return (
    <ToolShell title="Current Network Time" description="Compare local clock with network time" icon={<Clock className="h-6 w-6" />}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Local Time">
          <div className="text-center">
            <div className="text-3xl font-mono font-bold">{localTime.toLocaleTimeString()}</div>
            <div className="text-sm text-muted-foreground">{localTime.toLocaleDateString()}</div>
            <div className="text-xs text-muted-foreground mt-1">Timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}</div>
          </div>
        </ToolCard>
        <ToolCard title="UTC Time">
          <div className="text-center">
            <div className="text-3xl font-mono font-bold text-green-400">{localTime.toLocaleTimeString("en-US", { timeZone: "UTC" })}</div>
            <div className="text-sm text-muted-foreground">{localTime.toLocaleDateString("en-US", { timeZone: "UTC" })}</div>
          </div>
        </ToolCard>
      </div>
      {offset !== null && (
        <ToolCard title="Clock Offset">
          <div className="text-center">
            <div className="text-2xl font-mono">{offset > 0 ? "+" : ""}{offset}ms</div>
            <div className="text-sm text-muted-foreground">
              Your clock is {Math.abs(offset) < 100 ? "very accurate" : Math.abs(offset) < 1000 ? "slightly off" : "significantly off"}
            </div>
          </div>
        </ToolCard>
      )}
      <ToolCard title="Timestamps">
        <div className="grid grid-cols-2 gap-4 text-sm font-mono">
          <div><div className="text-xs text-muted-foreground">Unix (s)</div>{Math.floor(localTime.getTime() / 1000)}</div>
          <div><div className="text-xs text-muted-foreground">Unix (ms)</div>{localTime.getTime()}</div>
          <div><div className="text-xs text-muted-foreground">ISO 8601</div>{localTime.toISOString()}</div>
          <div><div className="text-xs text-muted-foreground">RFC 2822</div>{localTime.toUTCString()}</div>
        </div>
      </ToolCard>
    </ToolShell>
  );
}
