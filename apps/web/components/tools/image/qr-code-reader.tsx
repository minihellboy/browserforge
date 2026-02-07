"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { ScanLine, Copy, Camera, X } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { copyToClipboard } from "@/lib/utils";

export default function QrCodeReader() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number>(0);

  const decodeFromImage = useCallback(async (f: File) => {
    setFile(f);
    setResult(null);
    setError(null);

    try {
      const jsQR = (await import("jsqr")).default;
      const img = new Image();
      const url = URL.createObjectURL(f);
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = url;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      const code = jsQR(imageData.data, imageData.width, imageData.height);
      URL.revokeObjectURL(url);

      if (code) {
        setResult(code.data);
      } else {
        setError("No QR code found in image");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read QR code");
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);

      // Scan loop
      const scan = async () => {
        if (!videoRef.current || videoRef.current.readyState !== 4) {
          animFrameRef.current = requestAnimationFrame(scan);
          return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(videoRef.current, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        const jsQR = (await import("jsqr")).default;
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          setResult(code.data);
          stopCamera();
          return;
        }
        animFrameRef.current = requestAnimationFrame(scan);
      };
      scan();
    } catch (err) {
      setError("Failed to access camera");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    cancelAnimationFrame(animFrameRef.current);
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const isUrl = result && /^https?:\/\//i.test(result);

  return (
    <ToolShell
      title="QR Code Reader"
      description="Read QR codes from images or your camera."
      icon={<ScanLine className="h-6 w-6" />}
    >
      <ToolCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <FileDropzone
              onFileSelect={decodeFromImage}
              accept="image/*"
              currentFile={file}
              onClear={() => { setFile(null); setResult(null); setError(null); }}
              label="Drop an image with QR code"
            />
            <button
              onClick={cameraActive ? stopCamera : startCamera}
              className="flex items-center gap-2 w-full justify-center rounded-md bg-secondary hover:bg-secondary/80 py-2 px-4 text-sm font-medium transition-colors"
            >
              {cameraActive ? <X className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
              {cameraActive ? "Stop Camera" : "Scan with Camera"}
            </button>
          </div>

          <div>
            {cameraActive && (
              <video
                ref={videoRef}
                className="w-full rounded-lg border border-border"
                playsInline
                muted
              />
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}

            {result && (
              <div className="space-y-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-sm font-medium">QR Code Content:</p>
                <p className="text-sm font-mono break-all">{result}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      copyToClipboard(result);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="flex items-center gap-1 text-xs text-green-500"
                  >
                    <Copy className="h-3 w-3" />
                    {copied ? "Copied!" : "Copy"}
                  </button>
                  {isUrl && (
                    <a
                      href={result}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-green-500 hover:underline"
                    >
                      Open Link
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </ToolCard>
    </ToolShell>
  );
}
