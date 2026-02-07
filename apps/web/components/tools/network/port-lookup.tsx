"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { Hash } from "lucide-react";
import { Input } from "@/components/ui/input";

const PORTS: [number, string, string][] = [
  [20,"FTP Data","File Transfer Protocol (data)"],
  [21,"FTP Control","File Transfer Protocol (control)"],
  [22,"SSH","Secure Shell"],
  [23,"Telnet","Telnet (unencrypted)"],
  [25,"SMTP","Simple Mail Transfer Protocol"],
  [53,"DNS","Domain Name System"],
  [67,"DHCP Server","Dynamic Host Configuration"],
  [68,"DHCP Client","Dynamic Host Configuration"],
  [80,"HTTP","HyperText Transfer Protocol"],
  [110,"POP3","Post Office Protocol v3"],
  [123,"NTP","Network Time Protocol"],
  [143,"IMAP","Internet Message Access Protocol"],
  [161,"SNMP","Simple Network Management Protocol"],
  [194,"IRC","Internet Relay Chat"],
  [443,"HTTPS","HTTP Secure (TLS/SSL)"],
  [465,"SMTPS","SMTP over TLS"],
  [514,"Syslog","System Logging Protocol"],
  [587,"SMTP Submission","SMTP mail submission"],
  [636,"LDAPS","LDAP over TLS"],
  [993,"IMAPS","IMAP over TLS"],
  [995,"POP3S","POP3 over TLS"],
  [1433,"MSSQL","Microsoft SQL Server"],
  [1521,"Oracle","Oracle Database"],
  [3306,"MySQL","MySQL Database"],
  [3389,"RDP","Remote Desktop Protocol"],
  [5432,"PostgreSQL","PostgreSQL Database"],
  [5672,"AMQP","Advanced Message Queuing Protocol"],
  [5900,"VNC","Virtual Network Computing"],
  [6379,"Redis","Redis Database"],
  [8080,"HTTP Alt","HTTP Alternative"],
  [8443,"HTTPS Alt","HTTPS Alternative"],
  [9200,"Elasticsearch","Elasticsearch REST API"],
  [27017,"MongoDB","MongoDB Database"],
];

export default function PortLookupTool() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return PORTS;
    const q = search.toLowerCase();
    return PORTS.filter(([port, name, desc]) =>
      String(port).includes(q) || name.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <ToolShell title="Port Number Lookup" description="Search well-known port numbers and their services" icon={<Hash className="h-6 w-6" />}>
      <ToolCard>
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by port number or service name..." />
      </ToolCard>
      <div className="space-y-2">
        {filtered.map(([port, name, desc]) => (
          <div key={port} className="glass rounded-lg p-3 flex items-center gap-4">
            <span className="text-xl font-bold font-mono text-green-400 w-16">{port}</span>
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
