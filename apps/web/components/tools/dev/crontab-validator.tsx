"use client";

import { useState, useCallback } from "react";
import { Clock, CheckCircle2, XCircle } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";

interface CronField {
  name: string;
  min: number;
  max: number;
}

const FIELDS: CronField[] = [
  { name: "minute", min: 0, max: 59 },
  { name: "hour", min: 0, max: 23 },
  { name: "day of month", min: 1, max: 31 },
  { name: "month", min: 1, max: 12 },
  { name: "day of week", min: 0, max: 7 },
];

function validateField(value: string, field: CronField): boolean {
  if (value === "*") return true;
  const parts = value.split(",");
  for (const part of parts) {
    const stepMatch = part.match(/^(.+)\/(\d+)$/);
    const base = stepMatch ? stepMatch[1] : part;
    if (stepMatch) {
      const step = parseInt(stepMatch[2]);
      if (isNaN(step) || step < 1) return false;
    }
    if (base === "*") continue;
    const rangeMatch = base.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1]);
      const end = parseInt(rangeMatch[2]);
      if (start < field.min || end > field.max || start > end) return false;
      continue;
    }
    const num = parseInt(base);
    if (isNaN(num) || num < field.min || num > field.max) return false;
  }
  return true;
}

function getNextRuns(parts: string[], count: number): Date[] {
  const dates: Date[] = [];
  const now = new Date();
  const check = new Date(now);
  check.setSeconds(0, 0);
  check.setMinutes(check.getMinutes() + 1);

  const expand = (expr: string, min: number, max: number): number[] => {
    if (expr === "*") return Array.from({ length: max - min + 1 }, (_, i) => i + min);
    const vals = new Set<number>();
    for (const part of expr.split(",")) {
      const stepMatch = part.match(/^(.+)\/(\d+)$/);
      const step = stepMatch ? parseInt(stepMatch[2]) : 1;
      const base = stepMatch ? stepMatch[1] : part;
      if (base === "*") {
        for (let i = min; i <= max; i += step) vals.add(i);
      } else {
        const rangeMatch = base.match(/^(\d+)-(\d+)$/);
        if (rangeMatch) {
          for (let i = parseInt(rangeMatch[1]); i <= parseInt(rangeMatch[2]); i += step) vals.add(i);
        } else {
          vals.add(parseInt(base));
        }
      }
    }
    return [...vals].sort((a, b) => a - b);
  };

  const minutes = expand(parts[0], 0, 59);
  const hours = expand(parts[1], 0, 23);
  const months = expand(parts[3], 1, 12);
  const dows = expand(parts[4], 0, 7).map(d => d === 7 ? 0 : d);

  for (let i = 0; i < 525600 && dates.length < count; i++) {
    const m = check.getMinutes();
    const h = check.getHours();
    const dom = check.getDate();
    const mon = check.getMonth() + 1;
    const dow = check.getDay();

    if (minutes.includes(m) && hours.includes(h) && months.includes(mon) && dows.includes(dow)) {
      const domParts = parts[2];
      if (domParts === "*" || expand(domParts, 1, 31).includes(dom)) {
        dates.push(new Date(check));
      }
    }
    check.setMinutes(check.getMinutes() + 1);
  }
  return dates;
}

interface CronLine {
  raw: string;
  valid: boolean;
  errors: string[];
  nextRuns: Date[];
  description: string;
}

function describeCron(parts: string[]): string {
  const descs: string[] = [];
  if (parts[0] !== "*") descs.push(`at minute ${parts[0]}`);
  if (parts[1] !== "*") descs.push(`at hour ${parts[1]}`);
  if (parts[2] !== "*") descs.push(`on day ${parts[2]}`);
  if (parts[3] !== "*") descs.push(`in month ${parts[3]}`);
  if (parts[4] !== "*") descs.push(`on weekday ${parts[4]}`);
  return descs.length > 0 ? descs.join(", ") : "every minute";
}

export default function CrontabValidator() {
  const [input, setInput] = useState("*/5 * * * *\n0 9 * * 1-5\n30 2 1 * *\ninvalid line");
  const [results, setResults] = useState<CronLine[]>([]);

  const handleValidate = useCallback(() => {
    const lines = input.split("\n").filter(l => l.trim() && !l.trim().startsWith("#"));
    const parsed: CronLine[] = lines.map(raw => {
      const parts = raw.trim().split(/\s+/);
      if (parts.length < 5) {
        return { raw, valid: false, errors: ["Expected 5 fields"], nextRuns: [], description: "" };
      }
      const errors: string[] = [];
      parts.slice(0, 5).forEach((p, i) => {
        if (!validateField(p, FIELDS[i])) errors.push(`Invalid ${FIELDS[i].name}: ${p}`);
      });
      const valid = errors.length === 0;
      const nextRuns = valid ? getNextRuns(parts, 5) : [];
      const description = valid ? describeCron(parts) : "";
      return { raw, valid, errors, nextRuns, description };
    });
    setResults(parsed);
  }, [input]);

  const validCount = results.filter(r => r.valid).length;
  const invalidCount = results.filter(r => !r.valid).length;

  return (
    <ToolShell
      title="Crontab Validator"
      description="Validate crontab entries and show next scheduled run times."
      icon={<Clock className="h-6 w-6" />}
    >
      <ToolCard title="Crontab Input (one entry per line)">
        <textarea
          value={input} onChange={(e) => setInput(e.target.value)}
          rows={6}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
          placeholder="*/5 * * * *"
        />
        <button onClick={handleValidate}
          className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
          <Clock className="h-4 w-4" /> Validate
        </button>
      </ToolCard>
      {results.length > 0 && (
        <>
          <div className="flex gap-3 text-sm">
            <span className="text-emerald-400">{validCount} valid</span>
            {invalidCount > 0 && <span className="text-red-400">{invalidCount} invalid</span>}
          </div>
          {results.map((r, i) => (
            <ToolCard key={i}>
              <div className="flex items-start gap-2">
                {r.valid ? <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" /> : <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />}
                <div className="flex-1 space-y-2">
                  <code className="text-sm font-mono">{r.raw}</code>
                  {r.valid && <p className="text-xs text-muted-foreground">{r.description}</p>}
                  {r.errors.length > 0 && r.errors.map((err, j) => (
                    <p key={j} className="text-xs text-red-400">{err}</p>
                  ))}
                  {r.nextRuns.length > 0 && (
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium text-muted-foreground">Next 5 runs:</p>
                      {r.nextRuns.map((d, j) => (
                        <p key={j} className="text-xs font-mono text-muted-foreground">{d.toLocaleString()}</p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ToolCard>
          ))}
        </>
      )}
    </ToolShell>
  );
}
