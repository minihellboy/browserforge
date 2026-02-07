"use client";

import { useState, useCallback, useRef } from "react";
import { Eye } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

type CVDType = "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";

// Brettel/Vienot color transformation matrices
const MATRICES: Record<CVDType, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0.000],
    [0.558, 0.442, 0.000],
    [0.000, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0.000],
    [0.700, 0.300, 0.000],
    [0.000, 0.300, 0.700],
  ],
  tritanopia: [
    [0.950, 0.050, 0.000],
    [0.000, 0.433, 0.567],
    [0.000, 0.475, 0.525],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

const CVD_LABELS: Record<CVDType, { name: string; desc: string }> = {
  protanopia: { name: "Protanopia", desc: "Red-blind (~1% of males)" },
  deuteranopia: { name: "Deuteranopia", desc: "Green-blind (~1% of males)" },
  tritanopia: { name: "Tritanopia", desc: "Blue-blind (very rare)" },
  achromatopsia: { name: "Achromatopsia", desc: "Total color blindness (very rare)" },
};

export default function ColorBlindnessSim() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [cvdType, setCvdType] = useState<CVDType>("deuteranopia");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const applySimulation = useCallback(() => {
    if (!preview) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const matrix = MATRICES[cvdType];

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i] / 255;
        const g = data[i + 1] / 255;
        const b = data[i + 2] / 255;

        // Apply linear transformation
        const lr = Math.pow(r, 2.2);
        const lg = Math.pow(g, 2.2);
        const lb = Math.pow(b, 2.2);

        const nr = matrix[0][0] * lr + matrix[0][1] * lg + matrix[0][2] * lb;
        const ng = matrix[1][0] * lr + matrix[1][1] * lg + matrix[1][2] * lb;
        const nb = matrix[2][0] * lr + matrix[2][1] * lg + matrix[2][2] * lb;

        data[i] = Math.min(255, Math.max(0, Math.round(Math.pow(nr, 1 / 2.2) * 255)));
        data[i + 1] = Math.min(255, Math.max(0, Math.round(Math.pow(ng, 1 / 2.2) * 255)));
        data[i + 2] = Math.min(255, Math.max(0, Math.round(Math.pow(nb, 1 / 2.2) * 255)));
      }

      ctx.putImageData(imageData, 0, 0);
      setResultUrl(canvas.toDataURL("image/png"));
    };
    img.src = preview;
  }, [preview, cvdType]);

  const [hexInput, setHexInput] = useState("#ff0000");

  const simulateColor = (hex: string, type: CVDType): string => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const matrix = MATRICES[type];
    const lr = Math.pow(r, 2.2), lg = Math.pow(g, 2.2), lb = Math.pow(b, 2.2);
    const nr = matrix[0][0] * lr + matrix[0][1] * lg + matrix[0][2] * lb;
    const ng = matrix[1][0] * lr + matrix[1][1] * lg + matrix[1][2] * lb;
    const nb = matrix[2][0] * lr + matrix[2][1] * lg + matrix[2][2] * lb;
    const toHex = (v: number) => Math.min(255, Math.max(0, Math.round(Math.pow(v, 1 / 2.2) * 255))).toString(16).padStart(2, "0");
    return `#${toHex(nr)}${toHex(ng)}${toHex(nb)}`;
  };

  return (
    <ToolShell
      title="Color Blindness Simulator"
      description="Simulate how images and colors appear to people with color vision deficiency."
      icon={<Eye className="h-6 w-6" />}
    >
      <ToolCard title="Condition">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CVD_LABELS) as CVDType[]).map(t => (
            <button key={t} onClick={() => { setCvdType(t); setResultUrl(null); }}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                cvdType === t ? "bg-emerald-600 text-white" : "bg-secondary hover:bg-secondary/80"
              }`}>
              {CVD_LABELS[t].name}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{CVD_LABELS[cvdType].desc}</p>
      </ToolCard>

      <ToolCard title="Color Preview">
        <div className="flex items-center gap-4">
          <input type="color" value={hexInput} onChange={(e) => setHexInput(e.target.value)}
            className="w-12 h-12 rounded cursor-pointer border-0" />
          <input value={hexInput} onChange={(e) => setHexInput(e.target.value)}
            className="w-24 rounded-md border border-input bg-background px-2 py-1 text-sm font-mono" />
        </div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Original</p>
            <div className="h-16 rounded-lg border border-border" style={{ backgroundColor: hexInput }} />
            <p className="text-xs font-mono mt-1">{hexInput}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">{CVD_LABELS[cvdType].name}</p>
            <div className="h-16 rounded-lg border border-border" style={{ backgroundColor: simulateColor(hexInput, cvdType) }} />
            <p className="text-xs font-mono mt-1">{simulateColor(hexInput, cvdType)}</p>
          </div>
        </div>
      </ToolCard>

      <ToolCard title="Image Simulation">
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setResultUrl(null); }}
          accept="image/*" currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setResultUrl(null); }}
          label="Drop an image here"
        />
        {file && (
          <button onClick={applySimulation}
            className="flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            <Eye className="h-4 w-4" /> Simulate
          </button>
        )}
      </ToolCard>
      {(preview || resultUrl) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preview && (
            <ToolCard title="Original">
              <img src={preview} alt="Original" className="w-full rounded-lg border border-border" />
            </ToolCard>
          )}
          {resultUrl && (
            <ToolCard title={CVD_LABELS[cvdType].name}>
              <img src={resultUrl} alt="Simulated" className="w-full rounded-lg border border-border" />
            </ToolCard>
          )}
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </ToolShell>
  );
}
