"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { TrendingUp } from "lucide-react";
import { jStat } from "jstat";
import * as ss from "simple-statistics";
import { parseData } from "@/components/shared/data-table-input";

type TestType = "one-sample-t" | "two-sample-t" | "z-test";

export default function HypothesisTest() {
  const [testType, setTestType] = useState<TestType>("one-sample-t");
  const [data1Input, setData1Input] = useState("");
  const [data2Input, setData2Input] = useState("");
  const [mu0, setMu0] = useState("0");
  const [sigma, setSigma] = useState("1");
  const [alpha, setAlpha] = useState("0.05");

  const data1 = useMemo(() => parseData(data1Input), [data1Input]);
  const data2 = useMemo(() => parseData(data2Input), [data2Input]);

  const result = useMemo(() => {
    const a = parseFloat(alpha);
    if (isNaN(a) || a <= 0 || a >= 1) return null;

    if (testType === "one-sample-t") {
      if (data1.length < 2) return null;
      const mu = parseFloat(mu0);
      if (isNaN(mu)) return null;
      const mean = ss.mean(data1);
      const sd = ss.sampleStandardDeviation(data1);
      const n = data1.length;
      const se = sd / Math.sqrt(n);
      const tStat = (mean - mu) / se;
      const df = n - 1;
      const pValue = 2 * (1 - jStat.studentt.cdf(Math.abs(tStat), df));
      const tCrit = jStat.studentt.inv(1 - a / 2, df);
      const ciLower = mean - tCrit * se;
      const ciUpper = mean + tCrit * se;
      return {
        testName: "One-Sample t-Test",
        statLabel: "t-statistic",
        statistic: tStat,
        pValue,
        df,
        reject: pValue < a,
        ci: [ciLower, ciUpper],
        sampleMean: mean,
        sampleSD: sd,
        n,
        se,
      };
    }

    if (testType === "two-sample-t") {
      if (data1.length < 2 || data2.length < 2) return null;
      const mean1 = ss.mean(data1);
      const mean2 = ss.mean(data2);
      const sd1 = ss.sampleStandardDeviation(data1);
      const sd2 = ss.sampleStandardDeviation(data2);
      const n1 = data1.length;
      const n2 = data2.length;
      const se = Math.sqrt((sd1 * sd1) / n1 + (sd2 * sd2) / n2);
      const tStat = (mean1 - mean2) / se;
      const num = Math.pow((sd1 * sd1) / n1 + (sd2 * sd2) / n2, 2);
      const den =
        Math.pow((sd1 * sd1) / n1, 2) / (n1 - 1) +
        Math.pow((sd2 * sd2) / n2, 2) / (n2 - 1);
      const df = Math.floor(num / den);
      const pValue = 2 * (1 - jStat.studentt.cdf(Math.abs(tStat), df));
      const tCrit = jStat.studentt.inv(1 - a / 2, df);
      const diff = mean1 - mean2;
      const ciLower = diff - tCrit * se;
      const ciUpper = diff + tCrit * se;
      return {
        testName: "Two-Sample t-Test (Welch's)",
        statLabel: "t-statistic",
        statistic: tStat,
        pValue,
        df,
        reject: pValue < a,
        ci: [ciLower, ciUpper],
        sampleMean: diff,
        sampleSD: se,
        n: n1 + n2,
        se,
      };
    }

    if (testType === "z-test") {
      if (data1.length < 1) return null;
      const mu = parseFloat(mu0);
      const sig = parseFloat(sigma);
      if (isNaN(mu) || isNaN(sig) || sig <= 0) return null;
      const mean = ss.mean(data1);
      const n = data1.length;
      const se = sig / Math.sqrt(n);
      const zStat = (mean - mu) / se;
      const pValue = 2 * (1 - jStat.normal.cdf(Math.abs(zStat), 0, 1));
      const zCrit = jStat.normal.inv(1 - a / 2, 0, 1);
      const ciLower = mean - zCrit * se;
      const ciUpper = mean + zCrit * se;
      return {
        testName: "Z-Test",
        statLabel: "z-statistic",
        statistic: zStat,
        pValue,
        df: Infinity,
        reject: pValue < a,
        ci: [ciLower, ciUpper],
        sampleMean: mean,
        sampleSD: sig,
        n,
        se,
      };
    }

    return null;
  }, [testType, data1, data2, mu0, sigma, alpha]);

  return (
    <ToolShell
      title="Hypothesis Testing"
      description="Perform one-sample t-test, two-sample t-test, and z-test with p-value and confidence intervals"
      icon={<TrendingUp className="h-6 w-6" />}
    >
      <ToolCard title="Test Type">
        <div className="flex flex-wrap gap-2">
          {([
            { value: "one-sample-t" as TestType, label: "One-Sample t-Test" },
            { value: "two-sample-t" as TestType, label: "Two-Sample t-Test" },
            { value: "z-test" as TestType, label: "Z-Test" },
          ]).map((t) => (
            <button
              key={t.value}
              onClick={() => setTestType(t.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                testType === t.value
                  ? "bg-green-500 text-white"
                  : "bg-secondary hover:bg-secondary/80"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Data">
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">
              {testType === "two-sample-t" ? "Sample 1" : "Sample Data"}
            </label>
            <textarea
              className="w-full min-h-[100px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
              value={data1Input}
              onChange={(e) => setData1Input(e.target.value)}
              placeholder="Enter values..."
            />
            <div className="text-xs text-muted-foreground">{data1.length} values</div>
          </div>

          {testType === "two-sample-t" && (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Sample 2</label>
              <textarea
                className="w-full min-h-[100px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
                value={data2Input}
                onChange={(e) => setData2Input(e.target.value)}
                placeholder="Enter values..."
              />
              <div className="text-xs text-muted-foreground">{data2.length} values</div>
            </div>
          )}
        </div>
      </ToolCard>

      <ToolCard title="Parameters">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testType !== "two-sample-t" && (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">
                Hypothesized mean (mu0)
              </label>
              <input
                type="number"
                className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={mu0}
                onChange={(e) => setMu0(e.target.value)}
              />
            </div>
          )}
          {testType === "z-test" && (
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">
                Population Std Dev (sigma)
              </label>
              <input
                type="number"
                className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                value={sigma}
                onChange={(e) => setSigma(e.target.value)}
              />
            </div>
          )}
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">
              Significance Level (alpha)
            </label>
            <input
              type="number"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={alpha}
              onChange={(e) => setAlpha(e.target.value)}
              step="0.01"
              min="0.001"
              max="0.5"
            />
          </div>
        </div>
      </ToolCard>

      {result && (
        <ToolCard title="Results">
          <div className="space-y-4">
            <div className="text-lg font-semibold">{result.testName}</div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.statistic.toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground">{result.statLabel}</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.pValue < 0.0001 ? result.pValue.toExponential(4) : result.pValue.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">p-value</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.df === Infinity ? "inf" : result.df}
                </div>
                <div className="text-xs text-muted-foreground">Degrees of Freedom</div>
              </div>
              <div className="glass rounded-lg p-3 text-center">
                <div className="text-lg font-bold font-mono text-green-400">
                  {result.se.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">Standard Error</div>
              </div>
            </div>

            <div
              className={`p-4 rounded-lg border-2 text-center font-semibold ${
                result.reject
                  ? "border-red-500/50 bg-red-500/10 text-red-400"
                  : "border-green-500/50 bg-green-500/10 text-green-400"
              }`}
            >
              {result.reject
                ? `Reject H0 (p = ${result.pValue.toFixed(6)} < alpha = ${alpha})`
                : `Fail to reject H0 (p = ${result.pValue.toFixed(6)} >= alpha = ${alpha})`}
            </div>

            <div className="glass rounded-lg p-3">
              <div className="text-sm text-muted-foreground mb-1">
                {(100 * (1 - parseFloat(alpha))).toFixed(0)}% Confidence Interval
              </div>
              <div className="font-mono text-sm">
                [{result.ci[0].toFixed(6)}, {result.ci[1].toFixed(6)}]
              </div>
            </div>

            <div className="flex justify-end">
              <CopyButton
                value={`${result.testName}\n${result.statLabel}: ${result.statistic.toFixed(6)}\np-value: ${result.pValue.toFixed(6)}\ndf: ${result.df}\nCI: [${result.ci[0].toFixed(6)}, ${result.ci[1].toFixed(6)}]\nDecision: ${result.reject ? "Reject H0" : "Fail to reject H0"}`}
                label="Copy"
                variant="outline"
                size="sm"
              />
            </div>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
