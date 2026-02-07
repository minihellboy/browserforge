"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import * as math from "mathjs";

export default function PolynomialRoots() {
  const [degree, setDegree] = useState(3);
  const [coeffs, setCoeffs] = useState<string[]>(["1", "0", "-6", "0"]);

  const updateDegree = (d: number) => {
    const newCoeffs: string[] = [];
    for (let i = 0; i <= d; i++) {
      newCoeffs.push(coeffs[i] || "0");
    }
    setDegree(d);
    setCoeffs(newCoeffs);
  };

  const polyStr = useMemo(() => {
    return coeffs
      .map((c, i) => {
        const exp = degree - i;
        const coef = Number(c) || 0;
        if (coef === 0) return "";
        const sign = coef > 0 && i > 0 ? "+" : "";
        const coefStr = Math.abs(coef) === 1 && exp > 0 ? (coef < 0 ? "-" : "") : String(coef);
        if (exp === 0) return `${sign}${coef}`;
        if (exp === 1) return `${sign}${coefStr}x`;
        return `${sign}${coefStr}x^${exp}`;
      })
      .filter(Boolean)
      .join(" ") || "0";
  }, [coeffs, degree]);

  const roots = useMemo(() => {
    try {
      const numCoeffs = coeffs.map((c) => Number(c) || 0);
      if (numCoeffs[0] === 0) return { error: "Leading coefficient cannot be zero" };

      if (degree === 1) {
        const [a, b] = numCoeffs;
        return { roots: [{ real: -b / a, imag: 0 }] };
      }

      if (degree === 2) {
        const [a, b, c] = numCoeffs;
        const disc = b * b - 4 * a * c;
        if (disc >= 0) {
          return {
            roots: [
              { real: (-b + Math.sqrt(disc)) / (2 * a), imag: 0 },
              { real: (-b - Math.sqrt(disc)) / (2 * a), imag: 0 },
            ],
          };
        }
        const realPart = -b / (2 * a);
        const imagPart = Math.sqrt(-disc) / (2 * a);
        return {
          roots: [
            { real: realPart, imag: imagPart },
            { real: realPart, imag: -imagPart },
          ],
        };
      }

      // For higher degrees use companion matrix eigenvalues
      const n = degree;
      const companion: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
      for (let i = 1; i < n; i++) companion[i][i - 1] = 1;
      for (let i = 0; i < n; i++) companion[i][n - 1] = -numCoeffs[n - i] / numCoeffs[0];

      const eig = math.eigs(math.matrix(companion));
      const values = (Array.isArray(eig.values) ? eig.values : (eig.values as math.Matrix).toArray()) as (number | math.Complex)[];
      const result = values.map((v) => {
        if (typeof v === "number") return { real: v, imag: 0 };
        return { real: v.re, imag: v.im };
      });
      return { roots: result };
    } catch (e: unknown) {
      return { error: e instanceof Error ? e.message : "Error computing roots" };
    }
  }, [coeffs, degree]);

  const formatComplex = (r: { real: number; imag: number }) => {
    const re = Math.round(r.real * 1e10) / 1e10;
    const im = Math.round(r.imag * 1e10) / 1e10;
    if (im === 0) return `${re}`;
    if (re === 0) return `${im}i`;
    return `${re} ${im >= 0 ? "+" : "-"} ${Math.abs(im)}i`;
  };

  return (
    <ToolShell title="Polynomial Root Finder" description="Find real and complex roots of polynomials using companion matrix eigenvalues" icon={<TrendingUp className="h-6 w-6" />}>
      <ToolCard title="Degree">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={8}
            value={degree}
            onChange={(e) => updateDegree(Number(e.target.value))}
            className="flex-1 accent-green-500"
          />
          <span className="font-mono text-sm w-4">{degree}</span>
        </div>
      </ToolCard>

      <ToolCard title="Coefficients">
        <p className="text-xs text-muted-foreground mb-3">Enter coefficients from highest to lowest degree</p>
        <div className="flex flex-wrap gap-3">
          {coeffs.map((c, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="text-xs text-muted-foreground font-mono">
                {degree - i === 0 ? "const" : degree - i === 1 ? "x" : `x^${degree - i}`}
              </span>
              <input
                className="w-20 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500"
                value={c}
                onChange={(e) => {
                  const copy = [...coeffs];
                  copy[i] = e.target.value;
                  setCoeffs(copy);
                }}
              />
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-3 font-mono">{polyStr} = 0</p>
      </ToolCard>

      <ToolCard title="Roots">
        {"error" in roots ? (
          <p className="text-red-400 font-mono text-sm">{roots.error}</p>
        ) : (
          <div className="space-y-2">
            {roots.roots.map((r, i) => (
              <div key={i} className="flex items-center justify-between py-1 border-b border-border/50 last:border-0">
                <span className="font-mono text-sm">
                  <span className="text-muted-foreground">x{roots.roots.length > 1 ? i + 1 : ""} = </span>
                  <span className="text-green-400">{formatComplex(r)}</span>
                  {r.imag !== 0 && <span className="text-xs text-muted-foreground ml-2">(complex)</span>}
                </span>
                <CopyButton value={formatComplex(r)} />
              </div>
            ))}
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
