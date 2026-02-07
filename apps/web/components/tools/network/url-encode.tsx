"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Link } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function UrlEncodeTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [encodeType, setEncodeType] = useState<"component" | "full">("component");

  const convert = () => {
    try {
      if (mode === "encode") {
        setOutput(encodeType === "component" ? encodeURIComponent(input) : encodeURI(input));
      } else {
        setOutput(encodeType === "component" ? decodeURIComponent(input) : decodeURI(input));
      }
    } catch (e: any) {
      setOutput(`Error: ${e.message}`);
    }
  };

  return (
    <ToolShell title="URL Encoder/Decoder" description="Encode and decode URL components" icon={<Link className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="encode">Encode</TabsTrigger>
          <TabsTrigger value="decode">Decode</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="flex gap-2">
        <button onClick={() => setEncodeType("component")} className={`px-3 py-1 rounded text-xs ${encodeType === "component" ? "bg-green-500/20 text-green-400" : "text-muted-foreground"}`}>Component</button>
        <button onClick={() => setEncodeType("full")} className={`px-3 py-1 rounded text-xs ${encodeType === "full" ? "bg-green-500/20 text-green-400" : "text-muted-foreground"}`}>Full URI</button>
      </div>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[120px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "encode" ? "Hello World! @#$" : "Hello%20World%21%20%40%23%24"} />
        <Button onClick={convert} className="mt-2">{mode === "encode" ? "Encode" : "Decode"}</Button>
      </ToolCard>
      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap break-all">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
