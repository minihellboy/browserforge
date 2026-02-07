"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Lock } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function BasicAuthGenTool() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const encoded = useMemo(() => {
    if (!username && !password) return "";
    return btoa(`${username}:${password}`);
  }, [username, password]);

  const header = encoded ? `Authorization: Basic ${encoded}` : "";

  return (
    <ToolShell title="Basic Auth Generator" description="Generate HTTP Basic Authentication headers" icon={<Lock className="h-6 w-6" />}>
      <ToolCard title="Credentials">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <label className="text-sm w-20">Username:</label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm w-20">Password:</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" />
          </div>
        </div>
      </ToolCard>
      {encoded && (
        <>
          <ToolCard title="Base64 Encoded">
            <div className="flex items-center justify-between">
              <code className="font-mono text-sm break-all">{encoded}</code>
              <CopyButton value={encoded} />
            </div>
          </ToolCard>
          <ToolCard title="HTTP Header">
            <div className="flex items-center justify-between">
              <code className="font-mono text-sm break-all text-green-400">{header}</code>
              <CopyButton value={header} />
            </div>
          </ToolCard>
        </>
      )}
    </ToolShell>
  );
}
