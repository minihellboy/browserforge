"use client";
import { useState, useEffect } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Monitor } from "lucide-react";

export default function DeviceInfoTool() {
  const [info, setInfo] = useState<Record<string, string>>({});

  useEffect(() => {
    const nav = navigator as any;
    const screen = window.screen;
    const data: Record<string, string> = {
      "User Agent": navigator.userAgent,
      "Platform": navigator.platform,
      "Language": navigator.language,
      "Languages": navigator.languages.join(", "),
      "Online": navigator.onLine ? "Yes" : "No",
      "Cookies Enabled": navigator.cookieEnabled ? "Yes" : "No",
      "Do Not Track": nav.doNotTrack || "Not set",
      "Max Touch Points": String(navigator.maxTouchPoints),
      "Hardware Concurrency": String(navigator.hardwareConcurrency || "Unknown"),
      "Device Memory": nav.deviceMemory ? `${nav.deviceMemory} GB` : "Unknown",
      "Screen Resolution": `${screen.width} x ${screen.height}`,
      "Screen Available": `${screen.availWidth} x ${screen.availHeight}`,
      "Color Depth": `${screen.colorDepth}-bit`,
      "Pixel Ratio": String(window.devicePixelRatio),
      "Viewport": `${window.innerWidth} x ${window.innerHeight}`,
      "Timezone": Intl.DateTimeFormat().resolvedOptions().timeZone,
      "Timezone Offset": `UTC${new Date().getTimezoneOffset() > 0 ? "-" : "+"}${Math.abs(new Date().getTimezoneOffset() / 60)}`,
      "PDF Viewer": nav.pdfViewerEnabled ? "Yes" : "No",
      "WebGL": (() => {
        try {
          const canvas = document.createElement("canvas");
          const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
          if (gl) {
            const info = (gl as WebGLRenderingContext).getExtension("WEBGL_debug_renderer_info");
            return info ? (gl as WebGLRenderingContext).getParameter(info.UNMASKED_RENDERER_WEBGL) : "Supported";
          }
          return "Not supported";
        } catch { return "Not supported"; }
      })(),
    };
    setInfo(data);
  }, []);

  return (
    <ToolShell title="Device Information" description="View your device, browser, and system details" icon={<Monitor className="h-6 w-6" />}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {Object.entries(info).map(([key, value]) => (
          <ToolCard key={key}>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{key}</span>
              <CopyButton value={value} />
            </div>
            <div className="font-mono text-sm mt-1 break-all">{value}</div>
          </ToolCard>
        ))}
      </div>
    </ToolShell>
  );
}
