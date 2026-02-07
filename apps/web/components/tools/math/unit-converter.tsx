"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import * as math from "mathjs";

const CATEGORIES: Record<string, string[]> = {
  Length: ["mm", "cm", "m", "km", "in", "ft", "yd", "mi", "nmi"],
  Mass: ["mg", "g", "kg", "tonne", "oz", "lb", "ton"],
  Temperature: ["degC", "degF", "K"],
  Time: ["ms", "s", "min", "hour", "day", "week", "year"],
  Speed: ["m/s", "km/h", "mi/h", "knot", "ft/s"],
  Volume: ["mL", "L", "m^3", "gal", "qt", "pt", "cup", "floz", "tbsp", "tsp"],
  Area: ["mm^2", "cm^2", "m^2", "km^2", "ha", "acre", "in^2", "ft^2", "yd^2", "mi^2"],
  Energy: ["J", "kJ", "cal", "kcal", "Wh", "kWh", "BTU", "eV"],
  Data: ["b", "B", "kb", "kB", "Mb", "MB", "Gb", "GB", "Tb", "TB"],
};

export default function UnitConverter() {
  const [category, setCategory] = useState("Length");
  const [fromUnit, setFromUnit] = useState("m");
  const [toUnit, setToUnit] = useState("ft");
  const [value, setValue] = useState("1");

  const units = CATEGORIES[category] || [];

  const result = useMemo(() => {
    if (!value.trim() || isNaN(Number(value))) return null;
    try {
      const converted = math.evaluate(`${value} ${fromUnit} to ${toUnit}`);
      return math.format(converted, { precision: 10 });
    } catch (e: unknown) {
      return e instanceof Error ? e.message : "Conversion error";
    }
  }, [value, fromUnit, toUnit]);

  const swap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <ToolShell title="Unit Converter" description="Convert between units of length, mass, temperature, time, speed, volume, area, energy, and data" icon={<ArrowLeftRight className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex flex-wrap gap-2">
          {Object.keys(CATEGORIES).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                const u = CATEGORIES[cat];
                setFromUnit(u[0]);
                setToUnit(u[1] || u[0]);
              }}
              className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${category === cat ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Convert">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <div className="flex-1 w-full space-y-2">
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter value"
            />
            <select
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
            >
              {units.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>

          <button onClick={swap} className="bg-secondary hover:bg-secondary/80 p-2 rounded-lg transition-colors shrink-0">
            <ArrowLeftRight className="h-5 w-5" />
          </button>

          <div className="flex-1 w-full space-y-2">
            {result && (
              <div className="flex items-center justify-between bg-background border border-border rounded-lg px-3 py-2">
                <span className="font-mono text-sm text-green-400 break-all">{result}</span>
                <CopyButton value={result} />
              </div>
            )}
            <select
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
            >
              {units.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
      </ToolCard>
    </ToolShell>
  );
}
