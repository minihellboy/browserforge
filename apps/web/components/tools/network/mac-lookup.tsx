"use client";
import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Sample OUI database (top vendors)
const OUI_DB: Record<string, string> = {
  "00:00:5E": "IANA", "00:50:56": "VMware", "00:0C:29": "VMware",
  "00:1A:11": "Google", "08:00:27": "Oracle VirtualBox", "3C:22:FB": "Apple",
  "A4:83:E7": "Apple", "DC:A6:32": "Raspberry Pi", "B8:27:EB": "Raspberry Pi",
  "00:15:5D": "Microsoft Hyper-V", "00:1C:42": "Parallels",
  "00:16:3E": "Xen", "52:54:00": "QEMU", "00:25:90": "Super Micro",
  "F8:75:A4": "ASUS", "AC:DE:48": "Amazon", "FC:A1:83": "Amazon",
  "40:B0:76": "ASUS", "D8:BB:C1": "Dell", "F0:1F:AF": "Dell",
};

export default function MacLookupTool() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{ vendor: string; prefix: string } | null>(null);

  const lookup = () => {
    const cleaned = input.replace(/[:\-\.]/g, "").toUpperCase();
    if (cleaned.length < 6) return;
    const prefix = `${cleaned.slice(0, 2)}:${cleaned.slice(2, 4)}:${cleaned.slice(4, 6)}`;
    const vendor = OUI_DB[prefix] || "Unknown vendor (not in local database)";
    setResult({ vendor, prefix });
  };

  return (
    <ToolShell title="MAC Address Lookup" description="Look up MAC address vendor/manufacturer" icon={<Search className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <Input className="font-mono flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder="00:50:56:C0:00:01" />
          <Button onClick={lookup}>Lookup</Button>
        </div>
      </ToolCard>
      {result && (
        <ToolCard title="Result">
          <div className="space-y-2">
            <div><span className="text-sm text-muted-foreground">OUI Prefix:</span> <span className="font-mono">{result.prefix}</span></div>
            <div><span className="text-sm text-muted-foreground">Vendor:</span> <span className="font-mono text-green-400">{result.vendor}</span></div>
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
