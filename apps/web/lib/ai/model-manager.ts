/**
 * Shared AI Model Manager
 * Handles loading, caching, and inference for Transformers.js models.
 * Provides graceful degradation: WebGPU -> WebGL -> WASM -> CPU
 */

export type Backend = "webgpu" | "webgl" | "wasm" | "cpu";

export interface LoadProgress {
  progress: number;
  loaded: number;
  total: number;
  file?: string;
  status: string;
}

export type ProgressCallback = (p: LoadProgress) => void;

let detectedBackend: Backend | null = null;

export async function detectBestBackend(): Promise<Backend> {
  if (detectedBackend) return detectedBackend;

  // Check WebGPU
  if (typeof navigator !== "undefined" && "gpu" in navigator) {
    try {
      const adapter = await (navigator as any).gpu.requestAdapter();
      if (adapter) {
        detectedBackend = "webgpu";
        return "webgpu";
      }
    } catch {
      // fallthrough
    }
  }

  // Check WebGL2
  if (typeof document !== "undefined") {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2");
      if (gl) {
        detectedBackend = "webgl";
        return "webgl";
      }
    } catch {
      // fallthrough
    }
  }

  // Check WASM
  if (typeof WebAssembly !== "undefined") {
    detectedBackend = "wasm";
    return "wasm";
  }

  detectedBackend = "cpu";
  return "cpu";
}

/**
 * Generic loader for @huggingface/transformers pipeline
 */
export async function loadTransformersPipeline(
  task: string,
  model: string,
  onProgress?: ProgressCallback,
  options?: Record<string, unknown>
) {
  const { pipeline, env } = await import("@huggingface/transformers");

  // Configure for browser
  env.allowLocalModels = false;
  env.useBrowserCache = true;

  const backend = await detectBestBackend();

  const deviceMap: Record<Backend, string> = {
    webgpu: "webgpu",
    webgl: "webgl",
    wasm: "wasm",
    cpu: "wasm",
  };

  const pipe = await pipeline(task as any, model, {
    device: deviceMap[backend] as any,
    progress_callback: onProgress
      ? (data: any) => {
          if (data.status === "progress" && data.progress != null) {
            onProgress({
              progress: data.progress,
              loaded: data.loaded || 0,
              total: data.total || 0,
              file: data.file,
              status: `Downloading ${data.file || "model"}...`,
            });
          } else if (data.status === "ready") {
            onProgress({
              progress: 100,
              loaded: 0,
              total: 0,
              status: "Model ready",
            });
          } else if (data.status === "initiate") {
            onProgress({
              progress: 0,
              loaded: 0,
              total: 0,
              file: data.file,
              status: `Starting download of ${data.file || "model"}...`,
            });
          }
        }
      : undefined,
    ...options,
  });

  return { pipe, backend };
}
