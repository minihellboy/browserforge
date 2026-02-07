"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function IpInfoTool() {
  const [ip, setIp] = useState("");
  const [info, setInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookup = async () => {
    if (!ip) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query`);
      const data = await res.json();
      if (data.status === "fail") throw new Error(data.message);
      setInfo(data);
    } catch (e: any) {
      setError(e.message || "Lookup failed");
      setInfo(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolShell title="IP Info Lookup" description="Get geolocation, ISP, and security data for an IP address" icon={<Info className="h-6 w-6" />}>
      <ToolCard>
        <div className="flex gap-2">
          <Input className="font-mono flex-1" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="8.8.8.8" onKeyDown={(e) => e.key === "Enter" && lookup()} />
          <Button onClick={lookup} disabled={loading}>{loading ? "Looking up..." : "Lookup"}</Button>
        </div>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {info && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            ["IP", info.query],
            ["Country", `${info.country} (${info.countryCode})`],
            ["Region", info.regionName],
            ["City", info.city],
            ["ZIP", info.zip],
            ["Timezone", info.timezone],
            ["ISP", info.isp],
            ["Organization", info.org],
            ["AS", info.as],
            ["Coordinates", `${info.lat}, ${info.lon}`],
          ].map(([label, value]) => (
            <ToolCard key={String(label)}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{label}</span>
                <CopyButton value={String(value)} />
              </div>
              <div className="font-mono text-sm mt-1">{value}</div>
            </ToolCard>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
