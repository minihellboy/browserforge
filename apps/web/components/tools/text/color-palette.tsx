"use client";

import { useState, useMemo } from "react";
import { Palette } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";

type Harmony = "complementary" | "analogous" | "triadic" | "tetradic" | "split-complementary";

function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function generatePalette(hex: string, harmony: Harmony): string[] {
  const [h, s, l] = hexToHsl(hex);
  switch (harmony) {
    case "complementary":
      return [hex, hslToHex(h + 180, s, l)];
    case "analogous":
      return [hslToHex(h - 30, s, l), hex, hslToHex(h + 30, s, l)];
    case "triadic":
      return [hex, hslToHex(h + 120, s, l), hslToHex(h + 240, s, l)];
    case "tetradic":
      return [hex, hslToHex(h + 90, s, l), hslToHex(h + 180, s, l), hslToHex(h + 270, s, l)];
    case "split-complementary":
      return [hex, hslToHex(h + 150, s, l), hslToHex(h + 210, s, l)];
    default:
      return [hex];
  }
}

function generateShades(hex: string): string[] {
  const [h, s, l] = hexToHsl(hex);
  return [10, 20, 30, 40, 50, 60, 70, 80, 90].map(lightness => hslToHex(h, s, lightness));
}

export default function ColorPaletteTool() {
  const [baseColor, setBaseColor] = useState("#10b981");
  const [harmony, setHarmony] = useState<Harmony>("analogous");

  const palette = useMemo(() => generatePalette(baseColor, harmony), [baseColor, harmony]);
  const shades = useMemo(() => generateShades(baseColor), [baseColor]);

  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <ToolShell
      title="Color Palette Generator"
      description="Generate harmonious color palettes from a base color."
      icon={<Palette className="h-6 w-6" />}
    >
      <ToolCard title="Base Color">
        <div className="flex items-center gap-4">
          <input type="color" value={baseColor} onChange={(e) => setBaseColor(e.target.value)}
            className="w-16 h-16 rounded-lg cursor-pointer border-0" />
          <input value={baseColor} onChange={(e) => setBaseColor(e.target.value)}
            className="w-32 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" />
          <div className="flex flex-wrap gap-2">
            {(["complementary", "analogous", "triadic", "tetradic", "split-complementary"] as Harmony[]).map(h => (
              <button key={h} onClick={() => setHarmony(h)}
                className={`px-2 py-1 rounded text-xs font-medium ${
                  harmony === h ? "bg-emerald-600 text-white" : "bg-secondary"
                }`}>
                {h}
              </button>
            ))}
          </div>
        </div>
      </ToolCard>

      <ToolCard title={`${harmony.charAt(0).toUpperCase() + harmony.slice(1)} Palette`}>
        <div className="flex gap-3">
          {palette.map((color, i) => (
            <div key={i} className="flex-1 space-y-2">
              <div className="h-24 rounded-lg border border-border" style={{ backgroundColor: color }} />
              <div className="text-center space-y-0.5">
                <div className="flex items-center justify-center gap-1">
                  <span className="text-xs font-mono">{color}</span>
                  <CopyButton value={color} />
                </div>
                <p className="text-[10px] text-muted-foreground">{hexToRgb(color)}</p>
              </div>
            </div>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Shades">
        <div className="flex gap-1">
          {shades.map((color, i) => (
            <div key={i} className="flex-1 space-y-1">
              <div className="h-12 rounded border border-border/30" style={{ backgroundColor: color }} />
              <div className="flex items-center justify-center">
                <span className="text-[9px] font-mono">{color}</span>
              </div>
            </div>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="CSS Variables">
        <div className="flex justify-end">
          <CopyButton value={palette.map((c, i) => `--color-${i + 1}: ${c};`).join("\n")} />
        </div>
        <pre className="text-sm font-mono text-emerald-400">
          {palette.map((c, i) => `--color-${i + 1}: ${c};`).join("\n")}
        </pre>
      </ToolCard>
    </ToolShell>
  );
}
