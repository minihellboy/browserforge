"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { File } from "lucide-react";
import { Input } from "@/components/ui/input";

const MIME_TYPES: [string, string, string][] = [
  ["text/html",".html, .htm","HTML document"],
  ["text/css",".css","CSS stylesheet"],
  ["text/javascript",".js, .mjs","JavaScript"],
  ["text/plain",".txt","Plain text"],
  ["text/csv",".csv","Comma-separated values"],
  ["text/xml",".xml","XML document"],
  ["application/json",".json","JSON data"],
  ["application/xml",".xml","XML data"],
  ["application/pdf",".pdf","PDF document"],
  ["application/zip",".zip","ZIP archive"],
  ["application/gzip",".gz","GZIP archive"],
  ["application/x-tar",".tar","TAR archive"],
  ["application/octet-stream","","Binary data"],
  ["application/ld+json",".jsonld","JSON-LD"],
  ["application/xhtml+xml",".xhtml","XHTML"],
  ["application/x-www-form-urlencoded","","Form data"],
  ["multipart/form-data","","Form with files"],
  ["image/png",".png","PNG image"],
  ["image/jpeg",".jpg, .jpeg","JPEG image"],
  ["image/gif",".gif","GIF image"],
  ["image/svg+xml",".svg","SVG image"],
  ["image/webp",".webp","WebP image"],
  ["image/avif",".avif","AVIF image"],
  ["image/x-icon",".ico","ICO icon"],
  ["audio/mpeg",".mp3","MP3 audio"],
  ["audio/ogg",".ogg","OGG audio"],
  ["audio/wav",".wav","WAV audio"],
  ["audio/webm",".weba","WebM audio"],
  ["video/mp4",".mp4","MP4 video"],
  ["video/webm",".webm","WebM video"],
  ["video/ogg",".ogv","OGG video"],
  ["font/woff",".woff","WOFF font"],
  ["font/woff2",".woff2","WOFF2 font"],
  ["font/ttf",".ttf","TrueType font"],
  ["font/otf",".otf","OpenType font"],
  ["application/wasm",".wasm","WebAssembly"],
  ["application/manifest+json",".webmanifest","Web app manifest"],
];

export default function MimeTypeTool() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return MIME_TYPES;
    const q = search.toLowerCase();
    return MIME_TYPES.filter(([type, ext, desc]) =>
      type.includes(q) || ext.includes(q) || desc.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <ToolShell title="MIME Type Lookup" description="Search MIME types by extension or name" icon={<File className="h-6 w-6" />}>
      <ToolCard>
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by MIME type, extension, or description..." />
      </ToolCard>
      <div className="space-y-2">
        {filtered.map(([type, ext, desc]) => (
          <div key={type} className="glass rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <code className="font-mono text-sm text-green-400">{type}</code>
              <span className="text-sm text-muted-foreground">{ext}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm">{desc}</span>
              <CopyButton value={type} />
            </div>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
