"use client";

import { useState, useCallback, useRef } from "react";
import { Paintbrush, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

interface StylePreset {
  name: string;
  apply: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

const PRESETS: StylePreset[] = [
  {
    name: "Sepia",
    apply: (ctx, w, h) => {
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        d[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
        d[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
        d[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
      }
      ctx.putImageData(data, 0, 0);
    },
  },
  {
    name: "Posterize",
    apply: (ctx, w, h) => {
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      const levels = 4;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.round(d[i] / (256 / levels)) * (256 / levels);
        d[i + 1] = Math.round(d[i + 1] / (256 / levels)) * (256 / levels);
        d[i + 2] = Math.round(d[i + 2] / (256 / levels)) * (256 / levels);
      }
      ctx.putImageData(data, 0, 0);
    },
  },
  {
    name: "Oil Paint",
    apply: (ctx, w, h) => {
      const src = ctx.getImageData(0, 0, w, h);
      const dst = ctx.createImageData(w, h);
      const radius = 3;
      const intensityLevels = 20;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const intensityCount = new Array(intensityLevels + 1).fill(0);
          const avgR = new Array(intensityLevels + 1).fill(0);
          const avgG = new Array(intensityLevels + 1).fill(0);
          const avgB = new Array(intensityLevels + 1).fill(0);
          for (let ky = -radius; ky <= radius; ky++) {
            for (let kx = -radius; kx <= radius; kx++) {
              const px = Math.min(w - 1, Math.max(0, x + kx));
              const py = Math.min(h - 1, Math.max(0, y + ky));
              const idx = (py * w + px) * 4;
              const r = src.data[idx], g = src.data[idx + 1], b = src.data[idx + 2];
              const ci = Math.round(((r + g + b) / 3) * intensityLevels / 255);
              intensityCount[ci]++;
              avgR[ci] += r; avgG[ci] += g; avgB[ci] += b;
            }
          }
          let maxIdx = 0, maxCount = 0;
          for (let i = 0; i <= intensityLevels; i++) {
            if (intensityCount[i] > maxCount) { maxCount = intensityCount[i]; maxIdx = i; }
          }
          const oi = (y * w + x) * 4;
          dst.data[oi] = avgR[maxIdx] / maxCount;
          dst.data[oi + 1] = avgG[maxIdx] / maxCount;
          dst.data[oi + 2] = avgB[maxIdx] / maxCount;
          dst.data[oi + 3] = 255;
        }
      }
      ctx.putImageData(dst, 0, 0);
    },
  },
  {
    name: "Grayscale",
    apply: (ctx, w, h) => {
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        const avg = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        d[i] = d[i + 1] = d[i + 2] = avg;
      }
      ctx.putImageData(data, 0, 0);
    },
  },
  {
    name: "Invert",
    apply: (ctx, w, h) => {
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2];
      }
      ctx.putImageData(data, 0, 0);
    },
  },
  {
    name: "Emboss",
    apply: (ctx, w, h) => {
      const src = ctx.getImageData(0, 0, w, h);
      const dst = ctx.createImageData(w, h);
      const kernel = [-2, -1, 0, -1, 1, 1, 0, 1, 2];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          for (let c = 0; c < 3; c++) {
            let val = 0;
            for (let ky = -1; ky <= 1; ky++) {
              for (let kx = -1; kx <= 1; kx++) {
                const idx = ((y + ky) * w + (x + kx)) * 4 + c;
                val += src.data[idx] * kernel[(ky + 1) * 3 + (kx + 1)];
              }
            }
            dst.data[(y * w + x) * 4 + c] = Math.min(255, Math.max(0, val + 128));
          }
          dst.data[(y * w + x) * 4 + 3] = 255;
        }
      }
      ctx.putImageData(dst, 0, 0);
    },
  },
];

export default function AiStyleTransfer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const applyStyle = useCallback(() => {
    if (!preview) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);
      PRESETS[selectedStyle].apply(ctx, canvas.width, canvas.height);
      setResultUrl(canvas.toDataURL("image/png"));
    };
    img.src = preview;
  }, [preview, selectedStyle]);

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = `styled-${PRESETS[selectedStyle].name.toLowerCase()}.png`;
    a.click();
  };

  return (
    <ToolShell
      title="Image Style Transfer"
      description="Apply artistic style effects to images using canvas pixel manipulation."
      icon={<Paintbrush className="h-6 w-6" />}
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
        <ToolCard title="Style">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p, i) => (
              <button key={p.name} onClick={() => setSelectedStyle(i)}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  i === selectedStyle ? "bg-green-600 text-white" : "bg-secondary hover:bg-secondary/80"
                }`}>
                {p.name}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={applyStyle}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium transition-colors">
              <Paintbrush className="h-4 w-4" /> Apply Style
            </button>
            {resultUrl && (
              <button onClick={handleDownload}
                className="flex items-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 text-sm font-medium transition-colors">
                <Download className="h-4 w-4" /> Download
              </button>
            )}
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
            <ToolCard title={`Styled (${PRESETS[selectedStyle].name})`}>
              <img src={resultUrl} alt="Styled" className="w-full rounded-lg border border-border" />
            </ToolCard>
          )}
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </ToolShell>
  );
}
