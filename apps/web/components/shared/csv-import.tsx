"use client";

import { useState, useCallback, useRef } from "react";
import { Upload, FileText, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CSVImportProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  samples?: { label: string; data: string }[];
  className?: string;
  minHeight?: string;
}

function detectDelimiter(text: string): string {
  const firstLine = text.split("\n")[0] || "";
  const tabs = (firstLine.match(/\t/g) || []).length;
  const semis = (firstLine.match(/;/g) || []).length;
  const commas = (firstLine.match(/,/g) || []).length;
  if (tabs > commas && tabs > semis) return "\t";
  if (semis > commas) return ";";
  return ",";
}

function normalizeCSV(text: string): string {
  const delim = detectDelimiter(text);
  if (delim === ",") return text;
  return text
    .split("\n")
    .map((line) => line.split(delim).join(","))
    .join("\n");
}

export function CSVImport({
  value,
  onChange,
  placeholder = "Paste CSV data here, or drag a file...",
  samples,
  className,
  minHeight = "140px",
}: CSVImportProps) {
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) onChange(normalizeCSV(text));
      };
      reader.readAsText(file);
    },
    [onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const text = e.clipboardData.getData("text");
      if (text && detectDelimiter(text) !== ",") {
        e.preventDefault();
        onChange(normalizeCSV(text));
      }
    },
    [onChange]
  );

  const lines = value.trim().split("\n").filter(Boolean);
  const rowCount = Math.max(0, lines.length - 1);
  const colCount = lines.length > 0 ? lines[0].split(",").length : 0;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-green-400 transition-colors"
          >
            <Upload className="h-3 w-3" />
            Upload CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.tsv,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          {rowCount > 0 && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Table2 className="h-3 w-3" />
              {rowCount} rows, {colCount} cols
            </span>
          )}
        </div>
        {samples && samples.length > 0 && (
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground mr-1">Samples:</span>
            {samples.map((s) => (
              <button
                key={s.label}
                onClick={() => onChange(s.data)}
                className="text-xs px-2 py-0.5 rounded bg-secondary hover:bg-secondary/80 font-mono transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        className={cn(
          "relative rounded-lg border transition-colors",
          dragOver
            ? "border-green-500 bg-green-500/5"
            : "border-border"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <textarea
          className="w-full bg-background rounded-lg px-3 py-2 font-mono text-sm resize-y focus:outline-none focus:ring-1 focus:ring-green-500"
          style={{ minHeight }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onPaste={handlePaste}
          placeholder={placeholder}
          spellCheck={false}
        />
        {dragOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-green-500/5 rounded-lg pointer-events-none">
            <div className="flex items-center gap-2 text-green-400 font-mono text-sm">
              <FileText className="h-5 w-5" />
              Drop file to import
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
