"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { BarChart } from "lucide-react";

function computeStats(text: string) {
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, "").length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text ? text.split("\n").length : 0;
  const paragraphs = text.trim() ? text.trim().split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  const sentences = text.trim() ? text.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
  const avgWordLength = words > 0 ? (charsNoSpaces / words).toFixed(1) : "0";
  const readingTimeMin = Math.ceil(words / 200);
  const speakingTimeMin = Math.ceil(words / 130);
  const uniqueWords = new Set(text.toLowerCase().match(/\b\w+\b/g) || []).size;

  const freqMap = new Map<string, number>();
  (text.toLowerCase().match(/\b\w+\b/g) || []).forEach((w) => {
    freqMap.set(w, (freqMap.get(w) || 0) + 1);
  });
  const topWords = [...freqMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  return {
    chars, charsNoSpaces, words, lines, paragraphs, sentences,
    avgWordLength, readingTimeMin, speakingTimeMin, uniqueWords, topWords,
  };
}

export default function TextStatsTool() {
  const [input, setInput] = useState("");
  const stats = useMemo(() => computeStats(input), [input]);

  return (
    <ToolShell title="Text Statistics" description="Count words, characters, sentences, and analyze text" icon={<BarChart className="h-6 w-6" />}>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[200px] bg-transparent text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste or type text here..." />
      </ToolCard>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ["Characters", stats.chars],
          ["Characters (no spaces)", stats.charsNoSpaces],
          ["Words", stats.words],
          ["Unique Words", stats.uniqueWords],
          ["Sentences", stats.sentences],
          ["Lines", stats.lines],
          ["Paragraphs", stats.paragraphs],
          ["Avg Word Length", stats.avgWordLength],
          ["Reading Time", `${stats.readingTimeMin} min`],
          ["Speaking Time", `${stats.speakingTimeMin} min`],
        ].map(([label, value]) => (
          <div key={String(label)} className="glass rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-green-400">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      {stats.topWords.length > 0 && (
        <ToolCard title="Most Frequent Words">
          <div className="space-y-2">
            {stats.topWords.map(([word, count]) => (
              <div key={word} className="flex items-center gap-2">
                <span className="font-mono text-sm w-32 truncate">{word}</span>
                <div className="flex-1 h-4 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-green-500/50 rounded-full" style={{ width: `${(count / stats.topWords[0][1]) * 100}%` }} />
                </div>
                <span className="text-sm text-muted-foreground w-8 text-right">{count}</span>
              </div>
            ))}
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
