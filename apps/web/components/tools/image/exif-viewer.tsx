"use client";

import { useState, useCallback } from "react";
import { Info, MapPin } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";

interface ExifData {
  [key: string]: unknown;
}

export default function ExifViewer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [exifData, setExifData] = useState<ExifData | null>(null);
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setExifData(null);
    setGps(null);
    setError(null);

    try {
      const exifr = await import("exifr");
      const data = await exifr.parse(f, true);

      if (!data) {
        setError("No EXIF data found in this image");
        return;
      }

      setExifData(data);

      // Extract GPS
      if (data.latitude && data.longitude) {
        setGps({ lat: data.latitude, lng: data.longitude });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read EXIF data");
    }
  }, []);

  const formatValue = (val: unknown): string => {
    if (val === null || val === undefined) return "N/A";
    if (val instanceof Date) return val.toLocaleString();
    if (typeof val === "object") return JSON.stringify(val);
    return String(val);
  };

  const IMPORTANT_KEYS = [
    "Make", "Model", "DateTimeOriginal", "ExposureTime",
    "FNumber", "ISO", "FocalLength", "LensModel",
    "ImageWidth", "ImageHeight", "ColorSpace", "WhiteBalance",
    "Flash", "MeteringMode", "ExposureProgram", "Software",
  ];

  return (
    <ToolShell
      title="EXIF Viewer"
      description="Extract and display all EXIF metadata from images. View GPS location on a map."
      icon={<Info className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={handleFileSelect}
          accept="image/jpeg,image/tiff,image/webp,.jpg,.jpeg,.tiff,.webp"
          currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setExifData(null); setGps(null); }}
          label="Drop a JPEG/TIFF/WebP image"
          description="EXIF data is typically found in JPEG and TIFF files"
        />

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preview && (
            <div>
              <img src={preview} alt="Preview" className="w-full rounded-lg border border-border" />
            </div>
          )}

          {exifData && (
            <div className="space-y-4">
              {gps && (
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">GPS Location</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {gps.lat.toFixed(6)}, {gps.lng.toFixed(6)}
                  </p>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${gps.lat}&mlon=${gps.lng}#map=15/${gps.lat}/${gps.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-green-500 hover:underline mt-1 inline-block"
                  >
                    View on Map
                  </a>
                </div>
              )}

              <div className="space-y-1">
                <h3 className="text-sm font-medium mb-2">Key Metadata</h3>
                {IMPORTANT_KEYS.map((key) => {
                  const val = exifData[key];
                  if (val === undefined) return null;
                  return (
                    <div key={key} className="flex justify-between text-xs py-1 border-b border-border/50">
                      <span className="text-muted-foreground">{key}</span>
                      <span className="font-mono">{formatValue(val)}</span>
                    </div>
                  );
                })}
              </div>

              <details className="text-xs">
                <summary className="cursor-pointer text-sm font-medium">All Metadata</summary>
                <div className="mt-2 space-y-1 max-h-64 overflow-auto">
                  {Object.entries(exifData)
                    .filter(([, v]) => v !== undefined && typeof v !== "object")
                    .map(([key, val]) => (
                      <div key={key} className="flex justify-between py-1 border-b border-border/50">
                        <span className="text-muted-foreground">{key}</span>
                        <span className="font-mono text-right max-w-[200px] truncate">{formatValue(val)}</span>
                      </div>
                    ))}
                </div>
              </details>
            </div>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
