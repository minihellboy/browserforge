"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { ImageIcon, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { downloadFile } from "@/lib/utils";

export default function PlaceholderGenerator() {
  const [width, setWidth] = useState(640);
  const [height, setHeight] = useState(480);
  const [bgColor, setBgColor] = useState("#374151");
  const [textColor, setTextColor] = useState("#9ca3af");
  const [text, setText] = useState("");
  const [useGradient, setUseGradient] = useState(false);
  const [gradientEnd, setGradientEnd] = useState("#1f2937");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderPreview = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;

    if (useGradient) {
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, bgColor);
      gradient.addColorStop(1, gradientEnd);
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = bgColor;
    }
    ctx.fillRect(0, 0, width, height);

    const displayText = text || `${width} x ${height}`;
    const fontSize = Math.max(12, Math.min(width, height) / 8);
    ctx.font = `${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(displayText, width / 2, height / 2);
  }, [width, height, bgColor, textColor, text, useGradient, gradientEnd]);

  useEffect(() => {
    renderPreview();
  }, [renderPreview]);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadFile(blob, `placeholder_${width}x${height}.png`);
    });
  }, [width, height]);

  return (
    <ToolShell
      title="Placeholder Image Generator"
      description="Generate custom placeholder images with configurable dimensions, colors, and text."
      icon={<ImageIcon className="h-6 w-6" />}
    >
      <ToolCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Width</label>
                <input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value))} min={1} max={4096} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-sm font-medium">Height</label>
                <input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} min={1} max={4096} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Background</label>
                <div className="flex gap-2 mt-1">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-9 rounded cursor-pointer" />
                  <input type="text" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Text Color</label>
                <div className="flex gap-2 mt-1">
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-9 w-9 rounded cursor-pointer" />
                  <input type="text" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" />
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Custom Text (optional)</label>
              <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={`${width} x ${height}`} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" id="gradient" checked={useGradient} onChange={(e) => setUseGradient(e.target.checked)} className="rounded" />
              <label htmlFor="gradient" className="text-sm font-medium">Use gradient</label>
              {useGradient && (
                <input type="color" value={gradientEnd} onChange={(e) => setGradientEnd(e.target.value)} className="h-8 w-8 rounded cursor-pointer ml-2" />
              )}
            </div>

            <button onClick={handleDownload} className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium">
              <Download className="h-4 w-4" />
              Download PNG
            </button>
          </div>

          <div>
            <canvas
              ref={canvasRef}
              className="w-full rounded-lg border border-border"
              style={{ aspectRatio: `${width}/${height}` }}
            />
          </div>
        </div>
      </ToolCard>
    </ToolShell>
  );
}
