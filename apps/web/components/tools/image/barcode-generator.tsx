"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { BarChart3, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { downloadFile } from "@/lib/utils";

type BarcodeType = "code128" | "ean13" | "ean8" | "upca" | "itf14" | "code39" | "qrcode" | "datamatrix";

const BARCODE_TYPES: { value: BarcodeType; label: string; hint: string }[] = [
  { value: "code128", label: "CODE128", hint: "Any text" },
  { value: "ean13", label: "EAN-13", hint: "13 digits" },
  { value: "ean8", label: "EAN-8", hint: "8 digits" },
  { value: "upca", label: "UPC-A", hint: "12 digits" },
  { value: "itf14", label: "ITF-14", hint: "14 digits" },
  { value: "code39", label: "CODE39", hint: "Alphanumeric" },
  { value: "qrcode", label: "QR Code", hint: "Any text" },
  { value: "datamatrix", label: "DataMatrix", hint: "Any text" },
];

export default function BarcodeGenerator() {
  const [type, setType] = useState<BarcodeType>("code128");
  const [text, setText] = useState("Hello World");
  const [generated, setGenerated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleGenerate = useCallback(async () => {
    if (!text || !canvasRef.current) return;
    setError(null);

    try {
      const bwipjs = await import("bwip-js");

      // bwip-js canvas rendering
      (bwipjs as any).toCanvas(canvasRef.current, {
        bcid: type,
        text: text,
        scale: 3,
        height: 10,
        includetext: true,
        textxalign: "center",
      });
      setGenerated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate barcode");
      setGenerated(false);
    }
  }, [type, text]);

  const handleDownloadPng = useCallback(() => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (blob) downloadFile(blob, `barcode_${type}.png`, "image/png");
    });
  }, [type]);

  return (
    <ToolShell
      title="Barcode Generator"
      description="Generate barcodes in various formats: CODE128, EAN, UPC, and more."
      icon={<BarChart3 className="h-6 w-6" />}
    >
      <ToolCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Barcode Type</label>
              <select
                value={type}
                onChange={(e) => { setType(e.target.value as BarcodeType); setGenerated(false); }}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {BARCODE_TYPES.map((bt) => (
                  <option key={bt.value} value={bt.value}>
                    {bt.label} - {bt.hint}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Content</label>
              <input
                value={text}
                onChange={(e) => { setText(e.target.value); setGenerated(false); }}
                placeholder="Enter barcode content..."
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <button
              onClick={handleGenerate}
              className="rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              Generate Barcode
            </button>
          </div>

          <div className="flex flex-col items-center gap-3">
            <canvas ref={canvasRef} className="rounded-lg border border-border bg-white p-4" />
            {generated && (
              <button
                onClick={handleDownloadPng}
                className="flex items-center gap-1 text-sm text-green-500 hover:text-green-400"
              >
                <Download className="h-4 w-4" />
                Download PNG
              </button>
            )}
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
      </ToolCard>
    </ToolShell>
  );
}
