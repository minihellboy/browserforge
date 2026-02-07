"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Punycode encoding (simplified Bootstring)
function punycodeEncode(input: string): string {
  try {
    const url = new URL(`http://${input}`);
    return url.hostname;
  } catch {
    // Fallback - encode each part
    return input.split(".").map((part) => {
      if (/^[\x20-\x7E]*$/.test(part)) return part;
      return "xn--" + encodePart(part);
    }).join(".");
  }
}

function encodePart(str: string): string {
  const base = 36, tmin = 1, tmax = 26, skew = 38, damp = 700, initialBias = 72, initialN = 128;
  let n = initialN, delta = 0, bias = initialBias;
  const basic = [...str].filter((c) => c.charCodeAt(0) < 128);
  const output = [...basic];
  let h = basic.length, b = basic.length;
  if (b > 0) output.push("-");

  const codePoints = [...str].map((c) => c.codePointAt(0)!);
  const nonBasic = codePoints.filter((cp) => cp >= 128).sort((a, b) => a - b);

  for (const cp of [...new Set(nonBasic)]) {
    if (cp < n) continue;
    delta += (cp - n) * (h + 1);
    n = cp;
    for (const c of codePoints) {
      if (c < n) delta++;
      if (c === n) {
        let q = delta;
        for (let k = base; ; k += base) {
          const t = k <= bias ? tmin : k >= bias + tmax ? tmax : k - bias;
          if (q < t) break;
          output.push(String.fromCharCode(t + ((q - t) % (base - t)) < 26 ? t + ((q - t) % (base - t)) + 97 : t + ((q - t) % (base - t)) + 22));
          q = Math.floor((q - t) / (base - t));
        }
        output.push(String.fromCharCode(q < 26 ? q + 97 : q + 22));
        bias = adapt(delta, h + 1, h === b);
        delta = 0;
        h++;
      }
    }
    delta++;
    n++;
  }
  return output.join("");
}

function adapt(delta: number, numPoints: number, firstTime: boolean): number {
  delta = firstTime ? Math.floor(delta / 700) : delta >> 1;
  delta += Math.floor(delta / numPoints);
  let k = 0;
  while (delta > 455) { delta = Math.floor(delta / 35); k += 36; }
  return k + Math.floor(36 * delta / (delta + 38));
}

function punycodeDecode(input: string): string {
  try {
    const parts = input.split(".");
    return parts.map((part) => {
      if (!part.startsWith("xn--")) return part;
      // Use URL API trick for decoding
      try {
        const testUrl = new URL(`http://${input}`);
        return testUrl.hostname;
      } catch {
        return part;
      }
    }).join(".");
  } catch {
    return input;
  }
}

export default function PunycodeTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const convert = () => {
    if (mode === "encode") {
      setOutput(punycodeEncode(input));
    } else {
      setOutput(punycodeDecode(input));
    }
  };

  return (
    <ToolShell title="Punycode Converter" description="Convert between Unicode and Punycode for internationalized domain names" icon={<Languages className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="encode">Unicode to Punycode</TabsTrigger>
          <TabsTrigger value="decode">Punycode to Unicode</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[80px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "encode" ? "\u00fc\u00f1\u00ee\u00e7\u00f6\u00f0\u00e8.example.com" : "xn--example.com"} />
        <Button onClick={convert} className="mt-2">Convert</Button>
      </ToolCard>
      {output && (
        <ToolCard title="Output">
          <div className="flex items-center justify-between">
            <pre className="font-mono text-sm">{output}</pre>
            <CopyButton value={output} />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
