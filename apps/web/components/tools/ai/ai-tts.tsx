"use client";

import { useState, useCallback, useRef } from "react";
import { Volume2, Loader2, Download, Play, Square } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { ModelLoader, type ModelInfo } from "@/components/shared/model-loader";
import { downloadFile } from "@/lib/utils";
import type { Backend } from "@/lib/ai/model-manager";

const MODEL_INFO: ModelInfo = {
  name: "SpeechT5 TTS",
  size: "~120MB",
  description: "Text-to-speech synthesis model.",
};

export default function AiTts() {
  const [text, setText] = useState("");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [processing, setProcessing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backend, setBackend] = useState<Backend | undefined>();
  const [playing, setPlaying] = useState(false);
  const pipeRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const loadModel = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    try {
      const { loadTransformersPipeline } = await import("@/lib/ai/model-manager");
      const { pipe, backend: b } = await loadTransformersPipeline(
        "text-to-speech",
        "Xenova/speecht5_tts",
        (p) => { setModelProgress(p.progress); setProgressText(p.status); },
        { vocoder_id: "Xenova/speecht5_hifigan" }
      );
      pipeRef.current = pipe;
      setBackend(b);
      setModelLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load model. TTS may need WebGPU support.");
    } finally {
      setModelLoading(false);
    }
  }, []);

  const handleSynthesize = useCallback(async () => {
    if (!text.trim() || !pipeRef.current) return;
    setProcessing(true);
    setError(null);
    setAudioUrl(null);

    try {
      const result = await pipeRef.current(text);
      if (result && result.audio) {
        const audioData = result.audio;
        const sampleRate = result.sampling_rate || 16000;

        // Convert to WAV
        const numChannels = 1;
        const bitsPerSample = 16;
        const blockAlign = numChannels * (bitsPerSample / 8);
        const byteRate = sampleRate * blockAlign;
        const dataSize = audioData.length * (bitsPerSample / 8);
        const buffer = new ArrayBuffer(44 + dataSize);
        const view = new DataView(buffer);

        // WAV header
        const writeString = (offset: number, s: string) => {
          for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
        };
        writeString(0, "RIFF");
        view.setUint32(4, 36 + dataSize, true);
        writeString(8, "WAVE");
        writeString(12, "fmt ");
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, byteRate, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, bitsPerSample, true);
        writeString(36, "data");
        view.setUint32(40, dataSize, true);

        for (let i = 0; i < audioData.length; i++) {
          const sample = Math.max(-1, Math.min(1, audioData[i]));
          view.setInt16(44 + i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        }

        const blob = new Blob([buffer], { type: "audio/wav" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setAudioBlob(blob);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Speech synthesis failed");
    } finally {
      setProcessing(false);
    }
  }, [text]);

  const togglePlay = useCallback(() => {
    if (!audioUrl) return;
    if (playing && audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setPlaying(false);
      audio.play();
      setPlaying(true);
    }
  }, [audioUrl, playing]);

  return (
    <ToolShell
      title="AI Text to Speech"
      description="Generate speech from text using SpeechT5. Download as WAV."
      icon={<Volume2 className="h-6 w-6" />}
    >
      <ModelLoader
        modelInfo={MODEL_INFO} isLoaded={modelLoaded} isLoading={modelLoading}
        progress={modelProgress} progressText={progressText} error={error}
        onLoad={loadModel} backend={backend}
      />
      <ToolCard>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to convert to speech..."
          rows={4}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />

        {modelLoaded && (
          <button onClick={handleSynthesize} disabled={processing || !text.trim()}
            className="flex items-center gap-2 rounded-md bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 text-sm font-medium transition-colors">
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
            {processing ? "Generating speech..." : "Generate Speech"}
          </button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        {audioUrl && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <button onClick={togglePlay}
              className="flex items-center gap-1 text-sm text-green-500 hover:text-green-400">
              {playing ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? "Stop" : "Play"}
            </button>
            <audio src={audioUrl} className="flex-1 h-8" controls />
            <button onClick={() => audioBlob && downloadFile(audioBlob, "speech.wav")}
              className="flex items-center gap-1 text-sm text-green-500 hover:text-green-400">
              <Download className="h-4 w-4" /> WAV
            </button>
          </div>
        )}
      </ToolCard>
    </ToolShell>
  );
}
