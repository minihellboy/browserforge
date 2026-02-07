"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Shapes } from "lucide-react";

type Formula = "pythagoras" | "quadratic" | "distance" | "circle-area" | "sphere-vol" | "cylinder-vol" | "triangle-area" | "cone-vol";

const FORMULAS: {
  id: Formula; label: string; desc: string;
  inputs: { key: string; label: string; default: string }[];
  compute: (vals: Record<string, number>) => { label: string; value: number }[];
}[] = [
  {
    id: "pythagoras", label: "Pythagorean Theorem", desc: "a^2 + b^2 = c^2",
    inputs: [{ key: "a", label: "Side a", default: "3" }, { key: "b", label: "Side b", default: "4" }],
    compute: (v) => [{ label: "Hypotenuse c", value: Math.sqrt(v.a ** 2 + v.b ** 2) }],
  },
  {
    id: "quadratic", label: "Quadratic Formula", desc: "ax^2 + bx + c = 0",
    inputs: [{ key: "a", label: "a", default: "1" }, { key: "b", label: "b", default: "-5" }, { key: "c", label: "c", default: "6" }],
    compute: (v) => {
      const disc = v.b ** 2 - 4 * v.a * v.c;
      if (disc < 0) return [{ label: "No real roots (disc < 0)", value: disc }];
      return [
        { label: "x1", value: (-v.b + Math.sqrt(disc)) / (2 * v.a) },
        { label: "x2", value: (-v.b - Math.sqrt(disc)) / (2 * v.a) },
        { label: "Discriminant", value: disc },
      ];
    },
  },
  {
    id: "distance", label: "Distance Formula", desc: "d = sqrt((x2-x1)^2 + (y2-y1)^2)",
    inputs: [
      { key: "x1", label: "x1", default: "0" }, { key: "y1", label: "y1", default: "0" },
      { key: "x2", label: "x2", default: "3" }, { key: "y2", label: "y2", default: "4" },
    ],
    compute: (v) => {
      const d = Math.sqrt((v.x2 - v.x1) ** 2 + (v.y2 - v.y1) ** 2);
      const mx = (v.x1 + v.x2) / 2;
      const my = (v.y1 + v.y2) / 2;
      return [
        { label: "Distance", value: d },
        { label: "Midpoint X", value: mx },
        { label: "Midpoint Y", value: my },
      ];
    },
  },
  {
    id: "circle-area", label: "Circle", desc: "A = pi * r^2, C = 2 * pi * r",
    inputs: [{ key: "r", label: "Radius", default: "5" }],
    compute: (v) => [
      { label: "Area", value: Math.PI * v.r ** 2 },
      { label: "Circumference", value: 2 * Math.PI * v.r },
      { label: "Diameter", value: 2 * v.r },
    ],
  },
  {
    id: "sphere-vol", label: "Sphere", desc: "V = (4/3) * pi * r^3, A = 4 * pi * r^2",
    inputs: [{ key: "r", label: "Radius", default: "5" }],
    compute: (v) => [
      { label: "Volume", value: (4 / 3) * Math.PI * v.r ** 3 },
      { label: "Surface Area", value: 4 * Math.PI * v.r ** 2 },
    ],
  },
  {
    id: "cylinder-vol", label: "Cylinder", desc: "V = pi * r^2 * h",
    inputs: [{ key: "r", label: "Radius", default: "3" }, { key: "h", label: "Height", default: "10" }],
    compute: (v) => [
      { label: "Volume", value: Math.PI * v.r ** 2 * v.h },
      { label: "Lateral Area", value: 2 * Math.PI * v.r * v.h },
      { label: "Total Surface", value: 2 * Math.PI * v.r * (v.r + v.h) },
    ],
  },
  {
    id: "triangle-area", label: "Triangle (Heron's)", desc: "A = sqrt(s(s-a)(s-b)(s-c))",
    inputs: [{ key: "a", label: "Side a", default: "3" }, { key: "b", label: "Side b", default: "4" }, { key: "c", label: "Side c", default: "5" }],
    compute: (v) => {
      const s = (v.a + v.b + v.c) / 2;
      const area = Math.sqrt(s * (s - v.a) * (s - v.b) * (s - v.c));
      return [
        { label: "Area", value: area },
        { label: "Perimeter", value: v.a + v.b + v.c },
        { label: "Semi-perimeter", value: s },
      ];
    },
  },
  {
    id: "cone-vol", label: "Cone", desc: "V = (1/3) * pi * r^2 * h",
    inputs: [{ key: "r", label: "Radius", default: "3" }, { key: "h", label: "Height", default: "8" }],
    compute: (v) => {
      const slant = Math.sqrt(v.r ** 2 + v.h ** 2);
      return [
        { label: "Volume", value: (1 / 3) * Math.PI * v.r ** 2 * v.h },
        { label: "Slant Height", value: slant },
        { label: "Lateral Area", value: Math.PI * v.r * slant },
      ];
    },
  },
];

export default function QuickMath() {
  const [selected, setSelected] = useState<Formula>("pythagoras");
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    FORMULAS[0].inputs.forEach((i) => { init[i.key] = i.default; });
    return init;
  });

  const formula = FORMULAS.find((f) => f.id === selected)!;

  const switchFormula = (id: Formula) => {
    setSelected(id);
    const f = FORMULAS.find((ff) => ff.id === id)!;
    const init: Record<string, string> = {};
    f.inputs.forEach((i) => { init[i.key] = i.default; });
    setValues(init);
  };

  const results = useMemo(() => {
    const numVals: Record<string, number> = {};
    for (const i of formula.inputs) {
      const n = Number(values[i.key]);
      if (isNaN(n)) return null;
      numVals[i.key] = n;
    }
    try {
      return formula.compute(numVals);
    } catch {
      return null;
    }
  }, [formula, values]);

  return (
    <ToolShell title="Quick Math Formulas" description="Common formulas: Pythagorean theorem, quadratic, distance, area/volume of shapes" icon={<Shapes className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex flex-wrap gap-2">
          {FORMULAS.map((f) => (
            <button key={f.id} onClick={() => switchFormula(f.id)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${selected === f.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
              {f.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title={formula.label}>
        <p className="text-sm text-muted-foreground font-mono mb-3">{formula.desc}</p>
        <div className="flex flex-wrap gap-3">
          {formula.inputs.map((i) => (
            <div key={i.key} className="space-y-1">
              <label className="text-xs text-muted-foreground">{i.label}</label>
              <input
                type="number"
                className="w-24 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500"
                value={values[i.key] || ""}
                onChange={(e) => setValues({ ...values, [i.key]: e.target.value })}
              />
            </div>
          ))}
        </div>
      </ToolCard>

      {results && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {results.map((r) => (
            <ToolCard key={r.label}>
              <div className="text-xs text-muted-foreground">{r.label}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="font-mono text-lg text-green-400">{Math.round(r.value * 1e8) / 1e8}</span>
                <CopyButton value={String(Math.round(r.value * 1e8) / 1e8)} />
              </div>
            </ToolCard>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
