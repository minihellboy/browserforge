"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileCode } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STATUS_CODES: [number, string, string][] = [
  [100,"Continue","The server has received the request headers"],
  [101,"Switching Protocols","The server is switching protocols"],
  [200,"OK","The request was successful"],
  [201,"Created","A new resource was created"],
  [204,"No Content","Successful with no response body"],
  [301,"Moved Permanently","Resource permanently moved"],
  [302,"Found","Resource temporarily moved"],
  [304,"Not Modified","Resource has not been modified"],
  [307,"Temporary Redirect","Temporary redirect preserving method"],
  [308,"Permanent Redirect","Permanent redirect preserving method"],
  [400,"Bad Request","The request was malformed"],
  [401,"Unauthorized","Authentication required"],
  [403,"Forbidden","Access denied"],
  [404,"Not Found","Resource not found"],
  [405,"Method Not Allowed","HTTP method not supported"],
  [408,"Request Timeout","Request timed out"],
  [409,"Conflict","Request conflicts with current state"],
  [410,"Gone","Resource no longer available"],
  [413,"Payload Too Large","Request body too large"],
  [415,"Unsupported Media Type","Content type not supported"],
  [418,"I'm a Teapot","I'm a teapot (RFC 2324)"],
  [422,"Unprocessable Entity","Validation failed"],
  [429,"Too Many Requests","Rate limit exceeded"],
  [500,"Internal Server Error","Server encountered an error"],
  [502,"Bad Gateway","Invalid response from upstream"],
  [503,"Service Unavailable","Service is temporarily unavailable"],
  [504,"Gateway Timeout","Upstream server timed out"],
];

function getStatusColor(code: number): string {
  if (code < 200) return "text-blue-400";
  if (code < 300) return "text-green-400";
  if (code < 400) return "text-yellow-400";
  if (code < 500) return "text-orange-400";
  return "text-red-400";
}

export default function HttpStatusTool() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return STATUS_CODES;
    const q = search.toLowerCase();
    return STATUS_CODES.filter(([code, name, desc]) =>
      String(code).includes(q) || name.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <ToolShell title="HTTP Status Codes" description="Searchable HTTP status code reference" icon={<FileCode className="h-6 w-6" />}>
      <ToolCard>
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by code or description..." />
      </ToolCard>
      <div className="space-y-2">
        {filtered.map(([code, name, desc]) => (
          <div key={code} className="glass rounded-lg p-3 flex items-center gap-4">
            <span className={cn("text-2xl font-bold font-mono w-16", getStatusColor(code))}>{code}</span>
            <div>
              <div className="font-medium">{name}</div>
              <div className="text-sm text-muted-foreground">{desc}</div>
            </div>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
