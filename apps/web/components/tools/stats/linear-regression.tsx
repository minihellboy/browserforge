"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import * as ss from "simple-statistics";
import { parseData } from "@/components/shared/data-table-input";

export default function LinearRegressionTool() {
  const [xInput, setXInput] = useState("");
  const [yInput, setYInput] = useState("");
  const [predictInput, setPredictInput] = useState("");

  const xData = useMemo(() => parseData(xInput), [xInput]);
  const yData = useMemo(() => parseData(yInput), [yInput]);
  const predictValues = useMemo(() => parseData(predictInput), [predictInput]);

  const result = useMemo(() => {
    const n = Math.min(xData.length, yData.length);
    if (n < 2) return null;
    const x = xData.slice(0, n);
    const y = yData.slice(0, n);
    const pairs: [number, number][] = x.map((xi, i) => [xi, y[i]]);
    const reg = ss.linearRegression(pairs);
    const line = ss.linearRegressionLine(reg);
    const correlation = n >= 3 ? ss.sampleCorrelation(x, y) : 0;
    const rSquared = correlation * correlation;

    const predictions = predictValues.map((xv) => ({
      x: xv,
      y: line(xv),
    }));

    const residuals = pairs.map(([xi, yi]) => ({
      x: xi,
      actual: yi,
      predicted: line(xi),
      residual: yi - line(xi),
    }));

    return {
      slope: reg.m,
      intercept: reg.b,
      rSquared,
      correlation,
      n,
      predictions,
      residuals,
    };
  }, [xData, yData, predictValues]);

  return (
    <ToolShell
      title="Linear Regression"
      description="Fit a linear regression model, get the equation, R-squared, and make predictions"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="X Data (Independent)">
          <textarea
            className="w-full min-h-[120px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
            value={xInput}
            onChange={(e) => setXInput(e.target.value)}
            placeholder="Enter X values..."
          />
          <div className="text-xs text-muted-foreground">{xData.length} values</div>
        </ToolCard>
        <ToolCard title="Y Data (Dependent)">
          <textarea
            className="w-full min-h-[120px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
            value={yInput}
            onChange={(e) => setYInput(e.target.value)}
            placeholder="Enter Y values..."
          />
          <div className="text-xs text-muted-foreground">{yData.length} values</div>
        </ToolCard>
      </div>

      {result && (
        <>
          <ToolCard title="Regression Results">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.slope.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">Slope (m)</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.intercept.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">Intercept (b)</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.rSquared.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">R-squared</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.correlation.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">Correlation</div>
              </div>
            </div>
            <div className="mt-3 p-3 glass rounded-lg font-mono text-sm text-center">
              y = {result.slope.toFixed(6)}x {result.intercept >= 0 ? "+" : "-"}{" "}
              {Math.abs(result.intercept).toFixed(6)}
            </div>
            <div className="flex justify-end mt-2">
              <CopyButton
                value={`y = ${result.slope.toFixed(6)}x ${result.intercept >= 0 ? "+" : "-"} ${Math.abs(result.intercept).toFixed(6)}\nR-squared: ${result.rSquared.toFixed(6)}\nCorrelation: ${result.correlation.toFixed(6)}`}
                label="Copy"
                variant="outline"
                size="sm"
              />
            </div>
          </ToolCard>

          <ToolCard title="Predict Values">
            <textarea
              className="w-full min-h-[60px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
              value={predictInput}
              onChange={(e) => setPredictInput(e.target.value)}
              placeholder="Enter X values to predict Y..."
            />
            {result.predictions.length > 0 && (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm font-mono">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 text-muted-foreground">X</th>
                      <th className="text-left py-2 px-3 text-muted-foreground">Predicted Y</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.predictions.map((p, i) => (
                      <tr key={i} className="border-b border-border/50">
                        <td className="py-2 px-3">{p.x}</td>
                        <td className="py-2 px-3 text-green-400">{p.y.toFixed(6)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ToolCard>

          <ToolCard title="Residuals">
            <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
              <table className="w-full text-sm font-mono">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground">X</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Actual Y</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Predicted Y</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Residual</th>
                  </tr>
                </thead>
                <tbody>
                  {result.residuals.map((r, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-2 px-3">{r.x}</td>
                      <td className="py-2 px-3">{r.actual}</td>
                      <td className="py-2 px-3">{r.predicted.toFixed(4)}</td>
                      <td className={`py-2 px-3 ${r.residual >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {r.residual.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
