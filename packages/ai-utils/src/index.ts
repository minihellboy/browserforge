export type ModelBackend = "webgpu" | "wasm" | "cpu";

export interface ModelProgress {
  status: "downloading" | "loading" | "ready" | "error";
  progress: number;
  message?: string;
}

export type ProgressCallback = (progress: ModelProgress) => void;

export async function checkWebGPUSupport(): Promise<boolean> {
  if (typeof navigator === "undefined") return false;
  if (!("gpu" in navigator)) return false;
  try {
    const adapter = await (navigator as any).gpu.requestAdapter();
    return adapter !== null;
  } catch {
    return false;
  }
}

export function getBestBackend(): ModelBackend {
  if (typeof navigator !== "undefined" && "gpu" in navigator) {
    return "webgpu";
  }
  return "wasm";
}
