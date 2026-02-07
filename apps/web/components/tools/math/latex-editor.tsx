"use client";

import { useState, useEffect, useRef } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Type } from "lucide-react";
import * as katex from "katex";
import "katex/dist/katex.min.css";

const SYMBOL_GROUPS: Record<string, { label: string; cmd: string }[]> = {
  Greek: [
    { label: "alpha", cmd: "\\alpha" }, { label: "beta", cmd: "\\beta" }, { label: "gamma", cmd: "\\gamma" },
    { label: "delta", cmd: "\\delta" }, { label: "epsilon", cmd: "\\epsilon" }, { label: "theta", cmd: "\\theta" },
    { label: "lambda", cmd: "\\lambda" }, { label: "mu", cmd: "\\mu" }, { label: "pi", cmd: "\\pi" },
    { label: "sigma", cmd: "\\sigma" }, { label: "omega", cmd: "\\omega" }, { label: "phi", cmd: "\\phi" },
    { label: "Gamma", cmd: "\\Gamma" }, { label: "Delta", cmd: "\\Delta" }, { label: "Sigma", cmd: "\\Sigma" },
    { label: "Omega", cmd: "\\Omega" },
  ],
  Operators: [
    { label: "frac", cmd: "\\frac{a}{b}" }, { label: "sqrt", cmd: "\\sqrt{x}" }, { label: "sum", cmd: "\\sum_{i=0}^{n}" },
    { label: "prod", cmd: "\\prod_{i=0}^{n}" }, { label: "int", cmd: "\\int_{a}^{b}" }, { label: "lim", cmd: "\\lim_{x \\to \\infty}" },
    { label: "inf", cmd: "\\infty" }, { label: "partial", cmd: "\\partial" }, { label: "nabla", cmd: "\\nabla" },
    { label: "pm", cmd: "\\pm" }, { label: "times", cmd: "\\times" }, { label: "div", cmd: "\\div" },
    { label: "cdot", cmd: "\\cdot" }, { label: "neq", cmd: "\\neq" }, { label: "leq", cmd: "\\leq" },
    { label: "geq", cmd: "\\geq" },
  ],
  Structures: [
    { label: "matrix", cmd: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}" },
    { label: "cases", cmd: "\\begin{cases} x & \\text{if } x > 0 \\\\ -x & \\text{otherwise} \\end{cases}" },
    { label: "binom", cmd: "\\binom{n}{k}" },
    { label: "hat", cmd: "\\hat{x}" }, { label: "vec", cmd: "\\vec{x}" }, { label: "bar", cmd: "\\bar{x}" },
    { label: "dot", cmd: "\\dot{x}" }, { label: "overline", cmd: "\\overline{AB}" },
  ],
};

export default function LatexEditor() {
  const [input, setInput] = useState("E = mc^2");
  const [displayMode, setDisplayMode] = useState(true);
  const previewRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [renderError, setRenderError] = useState("");

  useEffect(() => {
    if (previewRef.current) {
      try {
        katex.render(input, previewRef.current, {
          displayMode,
          throwOnError: false,
          trust: true,
          strict: false,
        });
        setRenderError("");
      } catch (e: unknown) {
        setRenderError(e instanceof Error ? e.message : "Render error");
      }
    }
  }, [input, displayMode]);

  const insertSymbol = (cmd: string) => {
    if (!textareaRef.current) return;
    const ta = textareaRef.current;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const newValue = input.slice(0, start) + cmd + input.slice(end);
    setInput(newValue);
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + cmd.length, start + cmd.length);
    }, 0);
  };

  const templates = [
    { label: "Quadratic", tex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}" },
    { label: "Euler", tex: "e^{i\\pi} + 1 = 0" },
    { label: "Einstein", tex: "E = mc^2" },
    { label: "Integral", tex: "\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}" },
    { label: "Taylor", tex: "f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x-a)^n" },
    { label: "Derivative", tex: "\\frac{d}{dx}\\left[f(g(x))\\right] = f'(g(x)) \\cdot g'(x)" },
  ];

  return (
    <ToolShell title="LaTeX Renderer" description="Write LaTeX equations with live preview, symbol palette, and common templates" icon={<Type className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2 items-center flex-wrap">
          <button onClick={() => setDisplayMode(!displayMode)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${displayMode ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
            {displayMode ? "Display Mode" : "Inline Mode"}
          </button>
          <div className="flex gap-1 flex-wrap">
            {templates.map((t) => (
              <button key={t.label} onClick={() => setInput(t.tex)} className="text-xs bg-secondary/50 hover:bg-secondary px-2 py-0.5 rounded font-mono">{t.label}</button>
            ))}
          </div>
        </div>
      </ToolCard>

      <ToolCard title="Symbols">
        <div className="space-y-2">
          {Object.entries(SYMBOL_GROUPS).map(([group, symbols]) => (
            <div key={group}>
              <span className="text-xs text-muted-foreground">{group}</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {symbols.map((s) => (
                  <button key={s.label} onClick={() => insertSymbol(s.cmd)} className="text-xs bg-secondary/50 hover:bg-secondary px-1.5 py-0.5 rounded font-mono" title={s.cmd}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ToolCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="LaTeX Input">
          <textarea
            ref={textareaRef}
            className="w-full min-h-[200px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type LaTeX here..."
          />
          <div className="mt-2">
            <CopyButton value={input} label="Copy LaTeX" variant="outline" size="sm" />
          </div>
        </ToolCard>

        <ToolCard title="Preview">
          {renderError ? (
            <p className="text-red-400 font-mono text-sm">{renderError}</p>
          ) : (
            <div className="min-h-[200px] flex items-center justify-center p-4 bg-white rounded-lg overflow-auto">
              <div ref={previewRef} className="text-black" />
            </div>
          )}
        </ToolCard>
      </div>
    </ToolShell>
  );
}
