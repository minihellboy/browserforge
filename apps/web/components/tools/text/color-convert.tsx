"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Palette } from "lucide-react";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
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
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0;
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  if (max !== min) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(max * 100)];
}

function rgbToCmyk(r: number, g: number, b: number): [number, number, number, number] {
  if (r === 0 && g === 0 && b === 0) return [0, 0, 0, 100];
  const c = 1 - r / 255, m = 1 - g / 255, y = 1 - b / 255;
  const k = Math.min(c, m, y);
  return [
    Math.round(((c - k) / (1 - k)) * 100),
    Math.round(((m - k) / (1 - k)) * 100),
    Math.round(((y - k) / (1 - k)) * 100),
    Math.round(k * 100),
  ];
}

export default function ColorConvertTool() {
  const [hex, setHex] = useState("#10b981");

  const colors = useMemo(() => {
    try {
      const [r, g, b] = hexToRgb(hex);
      const [h, s, l] = rgbToHsl(r, g, b);
      const [hv, sv, v] = rgbToHsv(r, g, b);
      const [c, m, y, k] = rgbToCmyk(r, g, b);
      return {
        hex: rgbToHex(r, g, b),
        rgb: `rgb(${r}, ${g}, ${b})`,
        hsl: `hsl(${h}, ${s}%, ${l}%)`,
        hsv: `hsv(${hv}, ${sv}%, ${v}%)`,
        cmyk: `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`,
        hwb: `hwb(${h} ${Math.round((Math.min(r, g, b) / 255) * 100)}% ${Math.round((1 - Math.max(r, g, b) / 255) * 100)}%)`,
        r, g, b, valid: true,
      };
    } catch {
      return { hex: "", rgb: "", hsl: "", hsv: "", cmyk: "", hwb: "", r: 0, g: 0, b: 0, valid: false };
    }
  }, [hex]);

  return (
    <ToolShell title="Color Converter" description="Convert colors between HEX, RGB, HSL, HSV, CMYK, and more" icon={<Palette className="h-6 w-6" />}>
      <ToolCard title="Input Color">
        <div className="flex gap-4 items-center">
          <input type="color" value={colors.hex || "#000000"} onChange={(e) => setHex(e.target.value)} className="w-16 h-16 rounded-lg cursor-pointer border-0" />
          <input className="flex-1 bg-secondary rounded px-3 py-2 text-sm font-mono" value={hex} onChange={(e) => setHex(e.target.value)} placeholder="#10b981" />
        </div>
      </ToolCard>

      {colors.valid && (
        <>
          <div className="w-full h-24 rounded-lg" style={{ backgroundColor: colors.hex }} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { name: "HEX", value: colors.hex },
              { name: "RGB", value: colors.rgb },
              { name: "HSL", value: colors.hsl },
              { name: "HSV", value: colors.hsv },
              { name: "CMYK", value: colors.cmyk },
              { name: "HWB", value: colors.hwb },
            ].map(({ name, value }) => (
              <ToolCard key={name}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">{name}</span>
                  <CopyButton value={value} />
                </div>
                <pre className="font-mono text-sm mt-1">{value}</pre>
              </ToolCard>
            ))}
          </div>
        </>
      )}
    </ToolShell>
  );
}
