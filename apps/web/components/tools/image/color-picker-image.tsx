"use client";

import { useState, useCallback, useRef } from "react";
import { Pipette, Copy } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { copyToClipboard } from "@/lib/utils";

interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
  x: number;
  y: number;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export default function ColorPickerImage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pickedColor, setPickedColor] = useState<ColorInfo | null>(null);
  const [palette, setPalette] = useState<ColorInfo[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const handleFileSelect = useCallback(async (f: File) => {
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
    setPickedColor(null);
    setPalette([]);

    // Also prepare canvas
    const img = new Image();
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.src = url;
    });
    const canvas = canvasRef.current!;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);
    const ctx = canvas.getContext("2d")!;
    const pixel = ctx.getImageData(x, y, 1, 1).data;

    const hex = `#${pixel[0].toString(16).padStart(2, "0")}${pixel[1].toString(16).padStart(2, "0")}${pixel[2].toString(16).padStart(2, "0")}`;
    const rgb = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
    const [h, s, l] = rgbToHsl(pixel[0], pixel[1], pixel[2]);
    const hsl = `hsl(${h}, ${s}%, ${l}%)`;

    const color: ColorInfo = { hex, rgb, hsl, x, y };
    setPickedColor(color);
    setPalette((prev) => {
      if (prev.some((c) => c.hex === hex)) return prev;
      return [...prev.slice(-11), color];
    });
  }, []);

  const handleCopy = useCallback((value: string) => {
    copyToClipboard(value);
    setCopied(value);
    setTimeout(() => setCopied(null), 1500);
  }, []);

  return (
    <ToolShell
      title="Color Picker from Image"
      description="Pick colors from an uploaded image and build a palette."
      icon={<Pipette className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={handleFileSelect}
          accept="image/*"
          currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setPickedColor(null); setPalette([]); }}
          label="Drop an image to pick colors from"
        />

        {preview && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <canvas
                ref={canvasRef}
                onClick={handleClick}
                className="w-full rounded-lg border border-border cursor-crosshair"
              />
            </div>

            <div className="space-y-4">
              {pickedColor && (
                <div className="space-y-3">
                  <div
                    className="h-20 rounded-lg border border-border"
                    style={{ backgroundColor: pickedColor.hex }}
                  />
                  {[
                    { label: "HEX", value: pickedColor.hex },
                    { label: "RGB", value: pickedColor.rgb },
                    { label: "HSL", value: pickedColor.hsl },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between">
                      <div>
                        <span className="text-xs text-muted-foreground">{label}</span>
                        <p className="text-sm font-mono">{value}</p>
                      </div>
                      <button onClick={() => handleCopy(value)} className="text-xs text-green-500">
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {palette.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Palette</p>
                  <div className="grid grid-cols-6 gap-1">
                    {palette.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => setPickedColor(c)}
                        title={c.hex}
                        className="h-8 rounded border border-border hover:ring-2 ring-green-500/50 transition-all"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
