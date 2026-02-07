"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Hash } from "lucide-react";

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) result = (result * base) % mod;
    exp >>= 1n;
    base = (base * base) % mod;
  }
  return result;
}

function millerRabin(n: bigint): boolean {
  if (n < 2n) return false;
  if (n === 2n || n === 3n) return true;
  if (n % 2n === 0n) return false;
  let d = n - 1n;
  let r = 0n;
  while (d % 2n === 0n) { d >>= 1n; r++; }
  const witnesses = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const a of witnesses) {
    if (a >= n) continue;
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let i = 0n; i < r - 1n; i++) {
      x = (x * x) % n;
      if (x === n - 1n) { composite = false; break; }
    }
    if (composite) return false;
  }
  return true;
}

function factorize(n: bigint): bigint[] {
  if (n <= 1n) return [];
  const factors: bigint[] = [];
  while (n % 2n === 0n) { factors.push(2n); n /= 2n; }
  let d = 3n;
  while (d * d <= n && d < 1000000n) {
    while (n % d === 0n) { factors.push(d); n /= d; }
    d += 2n;
  }
  if (n > 1n) factors.push(n);
  return factors;
}

function nearestPrimes(n: bigint): { prev: bigint | null; next: bigint | null } {
  let prev: bigint | null = null;
  let next: bigint | null = null;
  if (n > 2n) {
    for (let i = n - 1n; i >= 2n && i > n - 10000n; i--) {
      if (millerRabin(i)) { prev = i; break; }
    }
  }
  for (let i = n + 1n; i < n + 10000n; i++) {
    if (millerRabin(i)) { next = i; break; }
  }
  return { prev, next };
}

function generatePrimes(start: bigint, end: bigint): bigint[] {
  const primes: bigint[] = [];
  let n = start < 2n ? 2n : start;
  if (n % 2n === 0n && n > 2n) n++;
  if (n === 2n) { primes.push(2n); n = 3n; }
  while (n <= end && primes.length < 500) {
    if (millerRabin(n)) primes.push(n);
    n += n === 2n ? 1n : 2n;
  }
  return primes;
}

export default function PrimeChecker() {
  const [input, setInput] = useState("127");
  const [rangeStart, setRangeStart] = useState("1");
  const [rangeEnd, setRangeEnd] = useState("100");
  const [tab, setTab] = useState<"check" | "range">("check");

  const checkResult = (() => {
    try {
      const n = BigInt(input);
      if (n < 0n) return null;
      const isPrime = millerRabin(n);
      const factors = factorize(n);
      const nearest = nearestPrimes(n);
      return { n, isPrime, factors, nearest };
    } catch {
      return null;
    }
  })();

  const primeRange = (() => {
    try {
      return generatePrimes(BigInt(rangeStart), BigInt(rangeEnd));
    } catch {
      return [];
    }
  })();

  return (
    <ToolShell title="Prime Number Checker" description="Check primality, factorize numbers, and generate primes using Miller-Rabin test" icon={<Hash className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <button onClick={() => setTab("check")} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${tab === "check" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>Check Number</button>
          <button onClick={() => setTab("range")} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${tab === "range" ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>Prime Range</button>
        </div>
      </ToolCard>

      {tab === "check" && (
        <>
          <ToolCard title="Number">
            <input
              className="w-full bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter a number..."
            />
          </ToolCard>

          {checkResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ToolCard title="Primality">
                <div className={`text-2xl font-bold ${checkResult.isPrime ? "text-green-400" : "text-red-400"}`}>
                  {checkResult.isPrime ? "PRIME" : "NOT PRIME"}
                </div>
              </ToolCard>
              <ToolCard title="Factorization">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-green-400">
                    {checkResult.factors.length > 0 ? checkResult.factors.join(" x ") : "N/A"}
                  </span>
                  {checkResult.factors.length > 0 && <CopyButton value={checkResult.factors.join(" x ")} />}
                </div>
              </ToolCard>
              <ToolCard title="Previous Prime">
                <span className="font-mono text-sm text-green-400">
                  {checkResult.nearest.prev?.toString() || "N/A"}
                </span>
              </ToolCard>
              <ToolCard title="Next Prime">
                <span className="font-mono text-sm text-green-400">
                  {checkResult.nearest.next?.toString() || "N/A"}
                </span>
              </ToolCard>
            </div>
          )}
        </>
      )}

      {tab === "range" && (
        <>
          <ToolCard title="Range">
            <div className="flex gap-3 items-center">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">From</span>
                <input className="w-28 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={rangeStart} onChange={(e) => setRangeStart(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">To</span>
                <input className="w-28 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={rangeEnd} onChange={(e) => setRangeEnd(e.target.value)} />
              </div>
            </div>
          </ToolCard>
          <ToolCard title={`Primes (${primeRange.length})`}>
            <div className="flex items-start justify-between">
              <div className="font-mono text-sm text-green-400 flex flex-wrap gap-2">
                {primeRange.map((p) => <span key={p.toString()} className="bg-secondary/50 rounded px-2 py-0.5">{p.toString()}</span>)}
                {primeRange.length === 0 && <span className="text-muted-foreground">No primes in range</span>}
              </div>
              {primeRange.length > 0 && <CopyButton value={primeRange.join(", ")} />}
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
