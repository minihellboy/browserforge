"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { Binary } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [inputType, setInputType] = useState<"text" | "file">("text");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const encodeText = () => {
    setError("");
    try {
      const encoder = new TextEncoder();
      const bytes = encoder.encode(input);
      let binary = "";
      bytes.forEach((b) => (binary += String.fromCharCode(b)));
      setOutput(btoa(binary));
    } catch (e: any) {
      setError(e.message);
    }
  };

  const decodeText = () => {
    setError("");
    try {
      const binary = atob(input.replace(/\s/g, ""));
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      setOutput(new TextDecoder().decode(bytes));
    } catch (e: any) {
      setError("Invalid Base64 input");
    }
  };

  const encodeFile = (f: File) => {
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setOutput(result.split(",")[1] || "");
    };
    reader.readAsDataURL(f);
  };

  const convert = () => {
    if (mode === "encode") {
      if (inputType === "file" && file) encodeFile(file);
      else encodeText();
    } else {
      decodeText();
    }
  };

  return (
    <ToolShell title="Base64 Encoder/Decoder" description="Encode and decode Base64 from text or files" icon={<Binary className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="encode">Encode</TabsTrigger>
          <TabsTrigger value="decode">Decode</TabsTrigger>
        </TabsList>
      </Tabs>

      {mode === "encode" && (
        <div className="flex gap-2">
          <Button size="sm" variant={inputType === "text" ? "default" : "secondary"} onClick={() => setInputType("text")}>Text</Button>
          <Button size="sm" variant={inputType === "file" ? "default" : "secondary"} onClick={() => setInputType("file")}>File</Button>
        </div>
      )}

      <ToolCard title="Input">
        {mode === "encode" && inputType === "file" ? (
          <FileDropzone onFileSelect={encodeFile} currentFile={file} onClear={() => { setFile(null); setOutput(""); }} />
        ) : (
          <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "encode" ? "Enter text to encode..." : "Enter Base64 to decode..."} />
        )}
        <Button onClick={convert} className="mt-2">{mode === "encode" ? "Encode" : "Decode"}</Button>
      </ToolCard>

      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}

      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2 gap-2">
            <CopyButton value={output} />
            <span className="text-xs text-muted-foreground">{output.length} chars</span>
          </div>
          <pre className="font-mono text-sm whitespace-pre-wrap break-all max-h-[400px] overflow-auto">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
