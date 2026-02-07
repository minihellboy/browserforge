"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Lock } from "lucide-react";

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let result = 1n;
  base = ((base % mod) + mod) % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) result = (result * base) % mod;
    exp >>= 1n;
    base = (base * base) % mod;
  }
  return result;
}

function modInverse(a: bigint, m: bigint): bigint | null {
  const g = extGcd(a, m);
  if (g.gcd !== 1n) return null;
  return ((g.x % m) + m) % m;
}

function extGcd(a: bigint, b: bigint): { gcd: bigint; x: bigint; y: bigint } {
  if (a === 0n) return { gcd: b, x: 0n, y: 1n };
  const r = extGcd(b % a, a);
  return { gcd: r.gcd, x: r.y - (b / a) * r.x, y: r.x };
}

function eulerTotient(n: bigint): bigint {
  if (n <= 0n) return 0n;
  let result = n;
  let temp = n;
  let p = 2n;
  while (p * p <= temp) {
    if (temp % p === 0n) {
      while (temp % p === 0n) temp /= p;
      result -= result / p;
    }
    p++;
  }
  if (temp > 1n) result -= result / temp;
  return result;
}

function chineseRemainder(remainders: bigint[], moduli: bigint[]): bigint | null {
  if (remainders.length !== moduli.length || remainders.length === 0) return null;
  let M = 1n;
  for (const m of moduli) M *= m;
  let result = 0n;
  for (let i = 0; i < remainders.length; i++) {
    const mi = M / moduli[i];
    const inv = modInverse(mi, moduli[i]);
    if (inv === null) return null;
    result = (result + remainders[i] * mi * inv) % M;
  }
  return ((result % M) + M) % M;
}

type Tab = "modpow" | "modinv" | "crt" | "totient";

export default function ModularArithmetic() {
  const [tab, setTab] = useState<Tab>("modpow");
  const [a, setA] = useState("2");
  const [b, setB] = useState("10");
  const [n, setN] = useState("1000000007");
  const [crtInput, setCrtInput] = useState("2 mod 3\n3 mod 5\n2 mod 7");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  function compute() {
    try {
      setError("");
      switch (tab) {
        case "modpow": {
          const ba = BigInt(a), bb = BigInt(b), bn = BigInt(n);
          if (bn <= 0n) throw new Error("Modulus must be positive");
          setResult(`${a}^${b} mod ${n} = ${modPow(ba, bb, bn)}`);
          break;
        }
        case "modinv": {
          const ba = BigInt(a), bn = BigInt(n);
          if (bn <= 0n) throw new Error("Modulus must be positive");
          const inv = modInverse(ba, bn);
          if (inv === null) setResult(`No modular inverse: gcd(${a}, ${n}) != 1`);
          else setResult(`${a}^(-1) mod ${n} = ${inv}`);
          break;
        }
        case "crt": {
          const lines = crtInput.trim().split("\n").filter((l) => l.trim());
          const remainders: bigint[] = [];
          const moduli: bigint[] = [];
          for (const line of lines) {
            const match = line.match(/(\d+)\s*mod\s*(\d+)/i);
            if (!match) throw new Error(`Invalid format: "${line}". Use "r mod m".`);
            remainders.push(BigInt(match[1]));
            moduli.push(BigInt(match[2]));
          }
          const sol = chineseRemainder(remainders, moduli);
          if (sol === null) setResult("No solution (moduli may not be coprime)");
          else {
            const M = moduli.reduce((acc, m) => acc * m, 1n);
            setResult(`x = ${sol} (mod ${M})`);
          }
          break;
        }
        case "totient": {
          const bn = BigInt(n);
          if (bn <= 0n) throw new Error("n must be positive");
          const phi = eulerTotient(bn);
          setResult(`phi(${n}) = ${phi}`);
          break;
        }
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
      setResult("");
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "modpow", label: "Modular Exponentiation" },
    { id: "modinv", label: "Modular Inverse" },
    { id: "crt", label: "Chinese Remainder" },
    { id: "totient", label: "Euler's Totient" },
  ];

  return (
    <ToolShell title="Modular Arithmetic" description="Modular exponentiation, inverse, Chinese Remainder Theorem, and Euler's totient using BigInt" icon={<Lock className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); setResult(""); setError(""); }} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${tab === t.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </ToolCard>

      <ToolCard title="Input">
        {tab === "modpow" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground font-mono">a^b mod n</p>
            <div className="flex gap-3 items-center flex-wrap">
              {[
                { label: "a (base)", val: a, set: setA },
                { label: "b (exponent)", val: b, set: setB },
                { label: "n (modulus)", val: n, set: setN },
              ].map(({ label, val, set }) => (
                <div key={label} className="space-y-1">
                  <label className="text-xs text-muted-foreground">{label}</label>
                  <input className="w-36 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={val} onChange={(e) => set(e.target.value)} />
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "modinv" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground font-mono">a^(-1) mod n</p>
            <div className="flex gap-3 items-center flex-wrap">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">a</label>
                <input className="w-36 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={a} onChange={(e) => setA(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">n (modulus)</label>
                <input className="w-36 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={n} onChange={(e) => setN(e.target.value)} />
              </div>
            </div>
          </div>
        )}
        {tab === "crt" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Enter congruences, one per line: &quot;remainder mod modulus&quot;</p>
            <textarea
              className="w-full min-h-[100px] bg-background border border-border rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
              value={crtInput}
              onChange={(e) => setCrtInput(e.target.value)}
              placeholder="2 mod 3&#10;3 mod 5&#10;2 mod 7"
            />
          </div>
        )}
        {tab === "totient" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground font-mono">phi(n) - count of integers 1..n coprime to n</p>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">n</label>
              <input className="w-36 bg-background border border-border rounded-lg px-2 py-1.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-green-500" value={n} onChange={(e) => setN(e.target.value)} />
            </div>
          </div>
        )}

        <button onClick={compute} className="bg-green-500 hover:bg-green-600 text-white font-mono text-sm px-4 py-2 rounded-lg transition-colors mt-3">
          Compute
        </button>
      </ToolCard>

      {(result || error) && (
        <ToolCard title="Result">
          {error ? (
            <p className="text-red-400 font-mono text-sm">{error}</p>
          ) : (
            <div className="flex items-center justify-between">
              <pre className="font-mono text-sm text-green-400 whitespace-pre-wrap break-all">{result}</pre>
              <CopyButton value={result} />
            </div>
          )}
        </ToolCard>
      )}
    </ToolShell>
  );
}
