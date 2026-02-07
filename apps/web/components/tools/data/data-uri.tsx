"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function DataUriTool() {
  const [mode, setMode] = useState<"file-to-uri" | "uri-to-file">("file-to-uri");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uriInput, setUriInput] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const fileToDataUri = (f: File) => {
    setFile(f);
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setOutput(result);
      if (f.type.startsWith("image/")) setPreviewUrl(result);
    };
    reader.readAsDataURL(f);
  };

  const uriToFile = () => {
    setError("");
    try {
      const match = uriInput.match(/^data:(.+?);base64,(.+)$/);
      if (!match) throw new Error("Invalid Data URI format");
      const mimeType = match[1];
      const b64 = match[2];
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: mimeType });
      const ext = mimeType.split("/")[1]?.split(";")[0] || "bin";
      const url = URL.createObjectURL(blob);

      setOutput(`MIME Type: ${mimeType}\nSize: ${bytes.length} bytes\nDownload ready`);
      if (mimeType.startsWith("image/")) setPreviewUrl(uriInput);

      // Create download link
      const a = document.createElement("a");
      a.href = url;
      a.download = `decoded-file.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <ToolShell title="File / Data URI Converter" description="Convert files to Data URIs and back" icon={<FileCode className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => { setMode(v as any); setOutput(""); setPreviewUrl(""); setError(""); }}>
        <TabsList>
          <TabsTrigger value="file-to-uri">File to Data URI</TabsTrigger>
          <TabsTrigger value="uri-to-file">Data URI to File</TabsTrigger>
        </TabsList>
      </Tabs>

      <ToolCard title="Input">
        {mode === "file-to-uri" ? (
          <FileDropzone onFileSelect={fileToDataUri} currentFile={file} onClear={() => { setFile(null); setOutput(""); setPreviewUrl(""); }} />
        ) : (
          <>
            <textarea className="w-full min-h-[150px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={uriInput} onChange={(e) => setUriInput(e.target.value)} placeholder="data:image/png;base64,iVBOR..." />
            <Button onClick={uriToFile} className="mt-2">Convert & Download</Button>
          </>
        )}
      </ToolCard>

      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}

      {previewUrl && (
        <ToolCard title="Preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Preview" className="max-h-[300px] rounded-lg" />
        </ToolCard>
      )}

      {output && mode === "file-to-uri" && (
        <ToolCard title="Data URI">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-xs whitespace-pre-wrap break-all max-h-[300px] overflow-auto">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
