"use client";

import { useState, useCallback, useRef } from "react";
import { Stamp, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

type Position = "top-left" | "top-center" | "top-right" | "center-left" | "center" | "center-right" | "bottom-left" | "bottom-center" | "bottom-right";

const POSITIONS: { id: Position; label: string }[] = [
  { id: "top-left", label: "TL" }, { id: "top-center", label: "TC" }, { id: "top-right", label: "TR" },
  { id: "center-left", label: "CL" }, { id: "center", label: "C" }, { id: "center-right", label: "CR" },
  { id: "bottom-left", label: "BL" }, { id: "bottom-center", label: "BC" }, { id: "bottom-right", label: "BR" },
];

function getCoords(pos: Position, w: number, h: number, tw: number, th: number, padding: number): [number, number] {
  let x = padding, y = padding + th;
  if (pos.includes("center") && !pos.includes("left") && !pos.includes("right")) x = (w - tw) / 2;
  if (pos.includes("right")) x = w - tw - padding;
  if (pos.includes("top")) y = padding + th;
  if (pos === "center" || pos === "center-left" || pos === "center-right") y = h / 2 + th / 2;
  if (pos.includes("bottom")) y = h - padding;
  return [x, y];
}

export default function ImageWatermark() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [text, setText] = useState("BrowserForge");
  const [position, setPosition] = useState<Position>("bottom-right");
  const [opacity, setOpacity] = useState(0.5);
  const [fontSize, setFontSize] = useState(32);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const applyWatermark = useCallback(() => {
    if (!preview || !text.trim()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      ctx.globalAlpha = opacity;
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textBaseline = "alphabetic";

      const metrics = ctx.measureText(text);
      const tw = metrics.width;
      const th = fontSize;
      const padding = 20;
      const [x, y] = getCoords(position, canvas.width, canvas.height, tw, th, padding);

      // Shadow
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;

      ctx.fillText(text, x, y);
      ctx.globalAlpha = 1;
      ctx.shadowColor = "transparent";

      setResultUrl(canvas.toDataURL("image/png"));
    };
    img.src = preview;
  }, [preview, text, position, opacity, fontSize]);

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = "watermarked-image.png";
    a.click();
  };

  return (
    <ToolShell
      title="Image Watermark"
      description="Add text watermarks to images with customizable position and opacity."
      icon={<Stamp className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setResultUrl(null); }}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setResultUrl(null); }}
          label="Drop an image here"
        />
      </ToolCard>
      {file && (
        <ToolCard title="Watermark Settings">
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium">Text</label>
              <input value={text} onChange={(e) => setText(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium">Position</label>
              <div className="grid grid-cols-3 gap-1 w-32 mt-1">
                {POSITIONS.map(p => (
                  <button key={p.id} onClick={() => setPosition(p.id)}
                    className={`px-1 py-1 rounded text-xs ${position === p.id ? "bg-emerald-600 text-white" : "bg-secondary"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-6">
              <div className="space-y-1">
                <label className="text-xs font-medium">Opacity: {(opacity * 100).toFixed(0)}%</label>
                <input type="range" min={0.1} max={1} step={0.05} value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))} className="w-40" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Size: {fontSize}px</label>
                <input type="range" min={12} max={120} step={2} value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))} className="w-40" />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={applyWatermark}
                className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
                <Stamp className="h-4 w-4" /> Apply Watermark
              </button>
              {resultUrl && (
                <button onClick={handleDownload}
                  className="flex items-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 text-sm font-medium transition-colors">
                  <Download className="h-4 w-4" /> Download
                </button>
              )}
            </div>
          </div>
        </ToolCard>
      )}
      {(preview || resultUrl) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preview && (
            <ToolCard title="Original">
              <img src={preview} alt="Original" className="w-full rounded-lg border border-border" />
            </ToolCard>
          )}
          {resultUrl && (
            <ToolCard title="Watermarked">
              <img src={resultUrl} alt="Watermarked" className="w-full rounded-lg border border-border" />
            </ToolCard>
          )}
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </ToolShell>
  );
}
