"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Percent } from "lucide-react";

type Tab = "of" | "is-what" | "change" | "markup";

export default function PercentageCalc() {
  const [tab, setTab] = useState<Tab>("of");
  const [a, setA] = useState("25");
  const [b, setB] = useState("200");

  const result = useMemo(() => {
    const na = Number(a);
    const nb = Number(b);
    if (isNaN(na) || isNaN(nb)) return null;

    switch (tab) {
      case "of":
        return { label: `${na}% of ${nb}`, value: (na / 100) * nb };
      case "is-what":
        return nb === 0 ? null : { label: `${na} is what % of ${nb}`, value: (na / nb) * 100 };
      case "change":
        return na === 0 ? null : { label: `Change from ${na} to ${nb}`, value: ((nb - na) / Math.abs(na)) * 100 };
      case "markup":
        return { label: `${na} with ${nb}% markup`, value: na * (1 + nb / 100) };
    }
  }, [a, b, tab]);

  const tabs: { id: Tab; label: string; aLabel: string; bLabel: string }[] = [
    { id: "of", label: "X% of Y", aLabel: "Percentage", bLabel: "Value" },
    { id: "is-what", label: "X is ?% of Y", aLabel: "X", bLabel: "Y" },
    { id: "change", label: "% Change", aLabel: "Old Value", bLabel: "New Value" },
    { id: "markup", label: "Markup/Down", aLabel: "Base Price", bLabel: "Markup %" },
  ];

  const current = tabs.find((t) => t.id === tab)!;

  return (
    <ToolShell title="Percentage Calculator" description="Calculate percentages: X% of Y, what % is X of Y, percentage change, markup/markdown" icon={<Percent className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${tab === t.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Input">
        <div className="flex gap-4 items-center flex-wrap">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">{current.aLabel}</label>
            <input
              type="number"
              className="w-36 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={a}
              onChange={(e) => setA(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">{current.bLabel}</label>
            <input
              type="number"
              className="w-36 bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={b}
              onChange={(e) => setB(e.target.value)}
            />
          </div>
        </div>
      </ToolCard>

      {result && (
        <ToolCard title="Result">
          <p className="text-sm text-muted-foreground mb-2">{result.label}</p>
          <div className="flex items-center justify-between">
            <span className="font-mono text-2xl text-green-400">
              {tab === "of" || tab === "markup" ? result.value.toFixed(2) : `${result.value.toFixed(2)}%`}
            </span>
            <CopyButton value={result.value.toFixed(2)} />
          </div>
          {tab === "change" && (
            <p className="text-sm mt-2">
              {result.value > 0 ? (
                <span className="text-green-400">Increase</span>
              ) : result.value < 0 ? (
                <span className="text-red-400">Decrease</span>
              ) : (
                <span className="text-muted-foreground">No change</span>
              )}
            </p>
          )}
        </ToolCard>
      )}
    </ToolShell>
  );
}
