"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { v5 as uuidv5 } from "uuid";

const NAMESPACES: Record<string, string> = {
  DNS: "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  URL: "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
  OID: "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
  X500: "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
};

export default function UUIDv5GeneratorPage() {
  const [name, setName] = useState("");
  const [nsType, setNsType] = useState<string>("DNS");
  const [customNs, setCustomNs] = useState("");
  const [uuid, setUuid] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = () => {
    if (!name) { setUuid(""); return; }
    const ns = nsType === "custom" ? customNs : NAMESPACES[nsType];
    try {
      setUuid(uuidv5(name, ns));
    } catch {
      setUuid("Invalid namespace UUID");
    }
  };

  const handleCopy = () => { navigator.clipboard.writeText(uuid); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolShell title="UUID v5 Generator" description="Generate SHA-1 name-based UUID v5 identifiers (RFC 4122)" icon={<Fingerprint className="h-6 w-6" />}>
      <ToolCard title="Namespace">
        <div className="flex flex-wrap gap-2 mb-3">
          {[...Object.keys(NAMESPACES), "custom"].map((ns) => (
            <button key={ns} onClick={() => setNsType(ns)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${nsType === ns ? "bg-green-500 text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
            >{ns === "custom" ? "Custom" : ns}</button>
          ))}
        </div>
        {nsType === "custom" && (
          <input type="text" value={customNs} onChange={(e) => setCustomNs(e.target.value)} placeholder="Enter custom namespace UUID..."
            className="w-full bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
        )}
      </ToolCard>

      <ToolCard title="Name">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter name..."
          className="w-full bg-background border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" />
      </ToolCard>

      <div className="flex justify-center">
        <button onClick={generate} disabled={!name}
          className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          Generate UUID v5
        </button>
      </div>

      <ToolCard title="UUID v5">
        <div className="flex items-center gap-2">
          <input readOnly value={uuid} placeholder="UUID will appear here..." className="flex-1 bg-background border border-border rounded-lg p-3 font-mono text-sm focus:outline-none" />
          {uuid && !uuid.startsWith("Invalid") && (
            <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-2">UUID v5 is deterministic: the same namespace + name always produces the same UUID. Uses SHA-1.</p>
      </ToolCard>
    </ToolShell>
  );
}
