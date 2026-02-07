"use client";

import { useState, useCallback, useRef } from "react";
import { Mic, Download, Loader2, FileAudio, Square } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { downloadFile, copyToClipboard } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "Whisper Tiny",
  size: "~75MB",
  description: "OpenAI Whisper for speech recognition.",
};

export default function AiSpeechToText() {
  const [file, setFile] = useState<File | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [transcript, setTranscript] = useState<{ text: string; chunks?: { text: string; timestamp: [number, number] }[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const [recording, setRecording] = useState(false);
  const pipeRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "automatic-speech-recognition",
        "Xenova/whisper-tiny",
        (p) => {
          setModelProgress(p.progress);
          setProgressText(p.status);
        },
        { return_timestamps: true }
      );
      pipeRef.current = pipe;
      setBackend(b);
      setModelLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load model");
    } finally {
      setModelLoading(false);
    }
  }, []);

  const processAudio = useCallback(async (audioBlob: Blob) => {
    if (!pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setTranscript(null);

    try {
      const arrayBuffer = await audioBlob.arrayBuffer();
      const audioCtx = new AudioContext({ sampleRate: 16000 });
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      const float32Data = audioBuffer.getChannelData(0);

      const result = await pipeRef.current(float32Data, {
        return_timestamps: true,
        chunk_length_s: 30,
        stride_length_s: 5,
      });

      setTranscript(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transcription failed");
    } finally {
      setProcessing(false);
    }
  }, []);

  const handleFileSelect = useCallback((f: File) => {
    setFile(f);
    setTranscript(null);
  }, []);

  const handleTranscribe = useCallback(async () => {
    if (!file) return;
    await processAudio(file);
  }, [file, processAudio]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setFile(new File([blob], "recording.webm", { type: "audio/webm" }));
        stream.getTracks().forEach((t) => t.stop());
        processAudio(blob);
      };

      mediaRecorder.start();
      setRecording(true);
    } catch {
      setError("Failed to access microphone");
    }
  }, [processAudio]);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }, []);

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const generateSRT = (): string => {
    if (!transcript?.chunks) return transcript?.text || "";
    return transcript.chunks
      .map((chunk, i) => {
        const start = formatTime(chunk.timestamp[0]).replace(":", ":") + ",000";
        const end = formatTime(chunk.timestamp[1]).replace(":", ":") + ",000";
        return `${i + 1}\n00:${start} --> 00:${end}\n${chunk.text.trim()}\n`;
      })
      .join("\n");
  };

  return (
    <ToolShell
      title="AI Speech to Text"
      description="Transcribe audio files or recordings using OpenAI Whisper. Runs in your browser."
      icon={<Mic className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO}
        isLoaded={modelLoaded}
        isLoading={modelLoading}
        progress={modelProgress}
        progressText={progressText}
        error={error}
        onLoad={loadModel}
        backend={backend}
      />

      <ToolCard>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <FileDropzone
              onFileSelect={handleFileSelect}
              accept="audio/*,video/*"
              currentFile={file}
              onClear={() => { setFile(null); setTranscript(null); }}
              label="Drop an audio/video file"
              description="MP3, WAV, WebM, MP4"
            />
            {modelLoaded && (
              <button
                onClick={recording ? stopRecording : startRecording}
                className={`flex items-center gap-2 w-full justify-center rounded-md py-2 px-4 text-sm font-medium transition-colors ${
                  recording
                    ? "bg-destructive text-white hover:bg-destructive/90"
                    : "bg-secondary hover:bg-secondary/80"
                }`}
              >
                {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {recording ? "Stop Recording" : "Record from Microphone"}
              </button>
            )}
            {file && modelLoaded && !recording && (
              <button
                onClick={handleTranscribe}
                disabled={processing}
                className="flex items-center gap-2 w-full justify-center rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors"
              >
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileAudio className="h-4 w-4" />}
                {processing ? "Transcribing..." : "Transcribe"}
              </button>
            )}
          </div>

          <div>
            {error && <p className="text-sm text-destructive">{error}</p>}

            {transcript && (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-secondary/50 max-h-64 overflow-auto">
                  <p className="text-sm whitespace-pre-wrap">{transcript.text}</p>
                </div>

                {transcript.chunks && transcript.chunks.length > 0 && (
                  <details className="text-xs">
                    <summary className="cursor-pointer text-sm font-medium">Timestamps</summary>
                    <div className="mt-2 space-y-1 max-h-40 overflow-auto">
                      {transcript.chunks.map((chunk, i) => (
                        <div key={i} className="flex gap-2">
                          <span className="text-muted-foreground font-mono">
                            [{formatTime(chunk.timestamp[0])} - {formatTime(chunk.timestamp[1])}]
                          </span>
                          <span>{chunk.text}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => copyToClipboard(transcript.text)}
                    className="text-xs text-green-500 hover:text-green-400"
                  >
                    Copy Text
                  </button>
                  <button
                    onClick={() => downloadFile(transcript.text, "transcript.txt")}
                    className="text-xs text-green-500 hover:text-green-400"
                  >
                    Download TXT
                  </button>
                  {transcript.chunks && (
                    <button
                      onClick={() => downloadFile(generateSRT(), "transcript.srt")}
                      className="text-xs text-green-500 hover:text-green-400"
                    >
                      Download SRT
                    </button>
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
