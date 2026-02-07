"use client";
import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Globe } from "lucide-react";

function parseUA(ua: string) {
  const result: Record<string, string> = {};
  // Browser detection
  if (ua.includes("Firefox/")) { const m = ua.match(/Firefox\/([\d.]+)/); result["Browser"] = `Firefox ${m?.[1]}`; }
  else if (ua.includes("Edg/")) { const m = ua.match(/Edg\/([\d.]+)/); result["Browser"] = `Edge ${m?.[1]}`; }
  else if (ua.includes("Chrome/")) { const m = ua.match(/Chrome\/([\d.]+)/); result["Browser"] = `Chrome ${m?.[1]}`; }
  else if (ua.includes("Safari/") && !ua.includes("Chrome")) { const m = ua.match(/Version\/([\d.]+)/); result["Browser"] = `Safari ${m?.[1]}`; }
  else result["Browser"] = "Unknown";

  // Engine
  if (ua.includes("Gecko/")) result["Engine"] = "Gecko";
  if (ua.includes("AppleWebKit/")) { const m = ua.match(/AppleWebKit\/([\d.]+)/); result["Engine"] = `WebKit ${m?.[1]}`; }
  if (ua.includes("Blink")) result["Engine"] = "Blink";

  // OS
  if (ua.includes("Windows NT 10.0")) result["OS"] = "Windows 10/11";
  else if (ua.includes("Windows NT")) { const m = ua.match(/Windows NT ([\d.]+)/); result["OS"] = `Windows NT ${m?.[1]}`; }
  else if (ua.includes("Mac OS X")) { const m = ua.match(/Mac OS X ([\d_]+)/); result["OS"] = `macOS ${m?.[1]?.replace(/_/g, ".")}`; }
  else if (ua.includes("Linux")) result["OS"] = "Linux";
  else if (ua.includes("Android")) { const m = ua.match(/Android ([\d.]+)/); result["OS"] = `Android ${m?.[1]}`; }
  else if (ua.includes("iPhone") || ua.includes("iPad")) { const m = ua.match(/OS ([\d_]+)/); result["OS"] = `iOS ${m?.[1]?.replace(/_/g, ".")}`; }
  else result["OS"] = "Unknown";

  // Device type
  if (ua.includes("Mobile")) result["Device"] = "Mobile";
  else if (ua.includes("Tablet") || ua.includes("iPad")) result["Device"] = "Tablet";
  else result["Device"] = "Desktop";

  // Bot
  if (/bot|crawl|spider|slurp/i.test(ua)) result["Bot"] = "Yes";
  else result["Bot"] = "No";

  result["Full UA"] = ua;
  return result;
}

export default function UserAgentTool() {
  const [input, setInput] = useState(typeof navigator !== "undefined" ? navigator.userAgent : "");
  const parsed = useMemo(() => parseUA(input), [input]);

  return (
    <ToolShell title="User Agent Parser" description="Parse and analyze user agent strings" icon={<Globe className="h-6 w-6" />}>
      <ToolCard title="User Agent String">
        <textarea className="w-full min-h-[80px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} />
      </ToolCard>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {Object.entries(parsed).filter(([k]) => k !== "Full UA").map(([key, value]) => (
          <ToolCard key={key}>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{key}</span>
              <CopyButton value={value} />
            </div>
            <div className="font-mono text-sm mt-1 text-green-400">{value}</div>
          </ToolCard>
        ))}
      </div>
    </ToolShell>
  );
}
