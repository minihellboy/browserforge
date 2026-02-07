"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const FIELD_NAMES = ["Minute", "Hour", "Day of Month", "Month", "Day of Week"];
const MONTH_NAMES = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function describeCronField(field: string, name: string, idx: number): string {
  if (field === "*") return `every ${name.toLowerCase()}`;
  if (field.includes("/")) {
    const [range, step] = field.split("/");
    return `every ${step} ${name.toLowerCase()}(s)${range !== "*" ? ` from ${range}` : ""}`;
  }
  if (field.includes(",")) {
    const parts = field.split(",");
    if (idx === 3) return parts.map((p) => MONTH_NAMES[parseInt(p)] || p).join(", ");
    if (idx === 4) return parts.map((p) => DAY_NAMES[parseInt(p)] || p).join(", ");
    return parts.join(", ");
  }
  if (field.includes("-")) {
    const [start, end] = field.split("-");
    return `${start} through ${end}`;
  }
  if (idx === 3 && MONTH_NAMES[parseInt(field)]) return MONTH_NAMES[parseInt(field)];
  if (idx === 4 && DAY_NAMES[parseInt(field)]) return DAY_NAMES[parseInt(field)];
  return `at ${field}`;
}

function parseCron(expression: string): { description: string; fields: { name: string; value: string; description: string }[]; nextExecutions: string[] } {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error("Cron expression must have exactly 5 fields");

  const fields = parts.map((p, i) => ({
    name: FIELD_NAMES[i],
    value: p,
    description: describeCronField(p, FIELD_NAMES[i], i),
  }));

  const descriptions: string[] = [];
  if (parts[0] !== "*") descriptions.push(`At minute ${parts[0]}`);
  if (parts[1] !== "*") descriptions.push(`past hour ${parts[1]}`);
  if (parts[2] !== "*") descriptions.push(`on day ${parts[2]}`);
  if (parts[3] !== "*") descriptions.push(`in ${describeCronField(parts[3], "Month", 3)}`);
  if (parts[4] !== "*") descriptions.push(`on ${describeCronField(parts[4], "Day", 4)}`);

  const description = descriptions.length > 0 ? descriptions.join(" ") : "Every minute";

  // Calculate next 5 executions
  const nextExecutions: string[] = [];
  const now = new Date();
  const test = new Date(now);
  for (let attempt = 0; attempt < 1000 && nextExecutions.length < 5; attempt++) {
    test.setMinutes(test.getMinutes() + 1);
    test.setSeconds(0);
    test.setMilliseconds(0);

    const min = test.getMinutes();
    const hour = test.getHours();
    const dom = test.getDate();
    const month = test.getMonth() + 1;
    const dow = test.getDay();

    if (!matchField(parts[0], min, 0, 59)) continue;
    if (!matchField(parts[1], hour, 0, 23)) continue;
    if (!matchField(parts[2], dom, 1, 31)) continue;
    if (!matchField(parts[3], month, 1, 12)) continue;
    if (!matchField(parts[4], dow, 0, 6)) continue;

    nextExecutions.push(test.toLocaleString());
  }

  return { description, fields, nextExecutions };
}

function matchField(field: string, value: number, min: number, max: number): boolean {
  if (field === "*") return true;
  if (field.includes("/")) {
    const [range, step] = field.split("/");
    const s = parseInt(step);
    const start = range === "*" ? min : parseInt(range);
    return (value - start) % s === 0 && value >= start;
  }
  if (field.includes(",")) return field.split(",").some((v) => parseInt(v) === value);
  if (field.includes("-")) {
    const [start, end] = field.split("-").map(Number);
    return value >= start && value <= end;
  }
  return parseInt(field) === value;
}

export default function CronParseTool() {
  const [expression, setExpression] = useState("*/15 * * * *");
  const [result, setResult] = useState<ReturnType<typeof parseCron> | null>(null);
  const [error, setError] = useState("");

  const parse = () => {
    setError("");
    try {
      setResult(parseCron(expression));
    } catch (e: any) {
      setError(e.message);
      setResult(null);
    }
  };

  return (
    <ToolShell title="Cron Expression Parser" description="Parse cron expressions to human-readable format with next executions" icon={<Clock className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <Input className="font-mono flex-1" value={expression} onChange={(e) => setExpression(e.target.value)} placeholder="*/15 * * * *" />
          <Button onClick={parse}>Parse</Button>
        </div>
        <div className="mt-2 text-xs text-muted-foreground font-mono">minute hour day-of-month month day-of-week</div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {result && (
        <>
          <ToolCard title="Description">
            <p className="text-lg text-green-400">{result.description}</p>
          </ToolCard>
          <ToolCard title="Fields">
            <div className="space-y-2">
              {result.fields.map((f) => (
                <div key={f.name} className="flex items-center gap-4">
                  <span className="text-sm font-medium w-32">{f.name}</span>
                  <code className="text-sm bg-secondary px-2 py-0.5 rounded">{f.value}</code>
                  <span className="text-sm text-muted-foreground">{f.description}</span>
                </div>
              ))}
            </div>
          </ToolCard>
          {result.nextExecutions.length > 0 && (
            <ToolCard title="Next Executions">
              <div className="space-y-1">
                {result.nextExecutions.map((d, i) => (
                  <div key={i} className="text-sm font-mono">{d}</div>
                ))}
              </div>
            </ToolCard>
          )}
        </>
      )}
    </ToolShell>
  );
}
