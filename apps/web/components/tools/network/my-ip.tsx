"use client";

import { useState, useEffect } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

interface IpInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  org?: string;
  timezone?: string;
  loc?: string;
}

export default function MyIpTool() {
  const [info, setInfo] = useState<IpInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchIp = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://ipapi.co/json/");
      const data = await res.json();
      setInfo({
        ip: data.ip,
        city: data.city,
        region: data.region,
        country: data.country_name,
        org: data.org,
        timezone: data.timezone,
        loc: `${data.latitude}, ${data.longitude}`,
      });
    } catch {
      try {
        const res = await fetch("https://api.ipify.org?format=json");
        const data = await res.json();
        setInfo({ ip: data.ip });
      } catch (e: any) {
        setError("Could not determine IP address");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIp(); }, []);

  return (
    <ToolShell title="My IP Address" description="Show your public IP address with geolocation" icon={<MapPin className="h-6 w-6" />}>
      {loading && <div className="text-center text-muted-foreground p-8">Detecting your IP address...</div>}
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {info && (
        <>
          <ToolCard>
            <div className="text-center">
              <div className="text-4xl font-mono font-bold text-green-400">{info.ip}</div>
              <CopyButton value={info.ip} label="Copy IP" variant="outline" size="sm" />
            </div>
          </ToolCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              ["City", info.city],
              ["Region", info.region],
              ["Country", info.country],
              ["Organization", info.org],
              ["Timezone", info.timezone],
              ["Coordinates", info.loc],
            ].filter(([_, v]) => v).map(([label, value]) => (
              <ToolCard key={String(label)}>
                <div className="text-sm text-muted-foreground">{label}</div>
                <div className="font-mono text-sm">{value}</div>
              </ToolCard>
            ))}
          </div>
          <Button variant="outline" onClick={fetchIp}>Refresh</Button>
        </>
      )}
    </ToolShell>
  );
}
