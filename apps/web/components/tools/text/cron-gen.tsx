"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Clock } from "lucide-react";

const PRESETS: Record<string, string> = {
  "Every minute": "* * * * *",
  "Every 5 minutes": "*/5 * * * *",
  "Every 15 minutes": "*/15 * * * *",
  "Every hour": "0 * * * *",
  "Every day at midnight": "0 0 * * *",
  "Every day at noon": "0 12 * * *",
  "Every Monday at 9am": "0 9 * * 1",
  "Every weekday at 9am": "0 9 * * 1-5",
  "1st of every month": "0 0 1 * *",
  "Every Sunday at 3am": "0 3 * * 0",
};

export default function CronGenTool() {
  const [minute, setMinute] = useState("*");
  const [hour, setHour] = useState("*");
  const [dom, setDom] = useState("*");
  const [month, setMonth] = useState("*");
  const [dow, setDow] = useState("*");

  const expression = useMemo(() => `${minute} ${hour} ${dom} ${month} ${dow}`, [minute, hour, dom, month, dow]);

  const applyPreset = (cron: string) => {
    const parts = cron.split(" ");
    setMinute(parts[0]);
    setHour(parts[1]);
    setDom(parts[2]);
    setMonth(parts[3]);
    setDow(parts[4]);
  };

  return (
    <ToolShell title="Cron Expression Generator" description="Build cron expressions visually" icon={<Clock className="h-6 w-6" />}>
      <ToolCard title="Presets">
        <div className="flex flex-wrap gap-2">
          {Object.entries(PRESETS).map(([name, cron]) => (
            <button key={name} onClick={() => applyPreset(cron)} className="px-3 py-1 rounded text-xs bg-secondary hover:bg-secondary/80 transition-colors">{name}</button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Fields">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { label: "Minute (0-59)", value: minute, setter: setMinute },
            { label: "Hour (0-23)", value: hour, setter: setHour },
            { label: "Day of Month (1-31)", value: dom, setter: setDom },
            { label: "Month (1-12)", value: month, setter: setMonth },
            { label: "Day of Week (0-6)", value: dow, setter: setDow },
          ].map(({ label, value, setter }) => (
            <div key={label} className="space-y-1">
              <label className="text-xs text-muted-foreground">{label}</label>
              <input className="w-full bg-secondary rounded px-2 py-1.5 text-sm font-mono" value={value} onChange={(e) => setter(e.target.value)} />
            </div>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Generated Expression">
        <div className="flex items-center justify-between">
          <code className="text-xl font-mono text-green-400">{expression}</code>
          <CopyButton value={expression} />
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          Syntax: * (any), */N (every N), N (specific), N-M (range), N,M (list)
        </div>
      </ToolCard>
    </ToolShell>
  );
}
