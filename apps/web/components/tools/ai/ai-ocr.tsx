"use client";

import { useState, useCallback, useRef } from "react";
import { ScanText, Copy, Download, Loader2 } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { copyToClipboard, downloadFile } from "@/lib/utils";

const LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "spa", label: "Spanish" },
  { code: "fra", label: "French" },
  { code: "deu", label: "German" },
  { code: "ita", label: "Italian" },
  { code: "por", label: "Portuguese" },
  { code: "rus", label: "Russian" },
  { code: "jpn", label: "Japanese" },
  { code: "kor", label: "Korean" },
  { code: "chi_sim", label: "Chinese (Simplified)" },
  { code: "chi_tra", label: "Chinese (Traditional)" },
  { code: "ara", label: "Arabic" },
  { code: "hin", label: "Hindi" },
];

export default function AiOcr() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [language, setLanguage] = useState("eng");
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [result, setResult] = useState<{ text: string; confidence: number; words?: any[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleProcess = useCallback(async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const Tesseract = await import("tesseract.js");
      const worker = await Tesseract.createWorker(language, 1, {
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            setProgress(Math.round(m.progress * 100));
            setProgressText("Recognizing text...");
          } else {
            setProgressText(m.status);
          }
        },
      });

      const { data } = await worker.recognize(file);
      setResult({
        text: data.text,
        confidence: data.confidence,
        words: data.words,
      });

      await worker.terminate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "OCR failed");
    } finally {
      setProcessing(false);
    }
  }, [file, language]);

  return (
    <ToolShell
      title="AI OCR / Text Extraction"
      description="Extract text from images using Tesseract.js OCR. Supports 100+ languages."
      icon={<ScanText className="h-6 w-6" />}
    >
      <ToolCard>
        <FileDropzone
          onFileSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setResult(null); }}
          accept="image/*"
          currentFile={file}
          onClear={() => { setFile(null); setPreview(null); setResult(null); }}
          label="Drop an image to extract text"
        />

        {file && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.label}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleProcess}
              disabled={processing}
              className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
            >
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanText className="h-4 w-4" />}
              {processing ? `Extracting... ${progress}%` : "Extract Text"}
            </button>

            {processing && (
              <div className="space-y-1">
                <div className="w-full bg-secondary rounded-full h-2">
                  <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">{progressText}</p>
              </div>
            )}
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preview && (
            <img src={preview} alt="Source" className="w-full rounded-lg border border-border" />
          )}

          {result && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Confidence: {result.confidence.toFixed(1)}%
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      copyToClipboard(result.text);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="flex items-center gap-1 text-xs text-green-500"
                  >
                    <Copy className="h-3 w-3" />
                    {copied ? "Copied!" : "Copy"}
                  </button>
                  <button
                    onClick={() => downloadFile(result.text, "ocr_result.txt")}
                    className="flex items-center gap-1 text-xs text-green-500"
                  >
                    <Download className="h-3 w-3" />
                    TXT
                  </button>
                </div>
              </div>
              <pre className="max-h-64 overflow-auto rounded-md bg-secondary/50 p-3 text-sm whitespace-pre-wrap">
                {result.text}
              </pre>
            </div>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
