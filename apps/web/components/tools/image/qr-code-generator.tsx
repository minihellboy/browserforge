"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { QrCode, Download } from "lucide-react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { downloadFile } from "@/lib/utils";

type QrMode = "text" | "url" | "wifi" | "vcard" | "sms" | "email" | "location" | "calendar";

export default function QrCodeGenerator() {
  const [mode, setMode] = useState<QrMode>("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("https://");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiType, setWifiType] = useState("WPA");
  const [vcardName, setVcardName] = useState("");
  const [vcardPhone, setVcardPhone] = useState("");
  const [vcardEmail, setVcardEmail] = useState("");
  const [smsNumber, setSmsNumber] = useState("");
  const [smsBody, setSmsBody] = useState("");
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [locLat, setLocLat] = useState("");
  const [locLng, setLocLng] = useState("");
  const [calTitle, setCalTitle] = useState("");
  const [calStart, setCalStart] = useState("");
  const [calEnd, setCalEnd] = useState("");
  const [size, setSize] = useState(256);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [generated, setGenerated] = useState(false);

  const getData = useCallback((): string => {
    switch (mode) {
      case "text": return text;
      case "url": return url;
      case "wifi": return `WIFI:T:${wifiType};S:${wifiSsid};P:${wifiPass};;`;
      case "vcard": return `BEGIN:VCARD\nVERSION:3.0\nFN:${vcardName}\nTEL:${vcardPhone}\nEMAIL:${vcardEmail}\nEND:VCARD`;
      case "sms": return `smsto:${smsNumber}:${smsBody}`;
      case "email": return `mailto:${emailTo}?subject=${encodeURIComponent(emailSubject)}`;
      case "location": return `geo:${locLat},${locLng}`;
      case "calendar": return `BEGIN:VEVENT\nSUMMARY:${calTitle}\nDTSTART:${calStart.replace(/[-:]/g, "")}\nDTEND:${calEnd.replace(/[-:]/g, "")}\nEND:VEVENT`;
      default: return text;
    }
  }, [mode, text, url, wifiSsid, wifiPass, wifiType, vcardName, vcardPhone, vcardEmail, smsNumber, smsBody, emailTo, emailSubject, locLat, locLng, calTitle, calStart, calEnd]);

  const handleGenerate = useCallback(async () => {
    const data = getData();
    if (!data) return;

    try {
      const QRCode = await import("qrcode");
      if (canvasRef.current) {
        await QRCode.toCanvas(canvasRef.current, data, {
          width: size,
          margin: 2,
          color: { dark: "#000000", light: "#ffffff" },
        });
        setGenerated(true);
      }
    } catch {
      // Ignore
    }
  }, [getData, size]);

  const handleDownload = useCallback(() => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (blob) downloadFile(blob, "qrcode.png", "image/png");
    });
  }, []);

  const modes: { value: QrMode; label: string }[] = [
    { value: "text", label: "Text" },
    { value: "url", label: "URL" },
    { value: "wifi", label: "WiFi" },
    { value: "vcard", label: "vCard" },
    { value: "sms", label: "SMS" },
    { value: "email", label: "Email" },
    { value: "location", label: "Location" },
    { value: "calendar", label: "Calendar" },
  ];

  return (
    <ToolShell
      title="QR Code Generator"
      description="Generate QR codes for text, URLs, WiFi, contacts, and more."
      icon={<QrCode className="h-6 w-6" />}
    >
      <ToolCard>
        <div className="flex flex-wrap gap-2">
          {modes.map((m) => (
            <button
              key={m.value}
              onClick={() => { setMode(m.value); setGenerated(false); }}
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                mode === m.value
                  ? "bg-green-600 text-white"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {mode === "text" && (
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter text..." rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          )}
          {mode === "url" && (
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          )}
          {mode === "wifi" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} placeholder="Network name" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} placeholder="Password" type="password" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <select value={wifiType} onChange={(e) => setWifiType(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None</option>
              </select>
            </div>
          )}
          {mode === "vcard" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input value={vcardName} onChange={(e) => setVcardName(e.target.value)} placeholder="Full name" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input value={vcardPhone} onChange={(e) => setVcardPhone(e.target.value)} placeholder="Phone" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input value={vcardEmail} onChange={(e) => setVcardEmail(e.target.value)} placeholder="Email" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
          )}
          {mode === "sms" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input value={smsNumber} onChange={(e) => setSmsNumber(e.target.value)} placeholder="Phone number" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input value={smsBody} onChange={(e) => setSmsBody(e.target.value)} placeholder="Message" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
          )}
          {mode === "email" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input value={emailTo} onChange={(e) => setEmailTo(e.target.value)} placeholder="Email address" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="Subject" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
          )}
          {mode === "location" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input value={locLat} onChange={(e) => setLocLat(e.target.value)} placeholder="Latitude" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input value={locLng} onChange={(e) => setLocLng(e.target.value)} placeholder="Longitude" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
          )}
          {mode === "calendar" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input value={calTitle} onChange={(e) => setCalTitle(e.target.value)} placeholder="Event title" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input type="datetime-local" value={calStart} onChange={(e) => setCalStart(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input type="datetime-local" value={calEnd} onChange={(e) => setCalEnd(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div>
            <label className="text-sm font-medium">Size: {size}px</label>
            <input type="range" min="128" max="512" step="32" value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-32 ml-2" />
          </div>
          <button onClick={handleGenerate} className="rounded-md bg-green-600 hover:bg-green-700 text-white py-2 px-4 text-sm font-medium transition-colors">
            Generate
          </button>
        </div>

        <div className="flex flex-col items-center gap-3">
          <canvas ref={canvasRef} className="rounded-lg border border-border bg-white" />
          {generated && (
            <button onClick={handleDownload} className="flex items-center gap-1 text-sm text-green-500 hover:text-green-400">
              <Download className="h-4 w-4" /> Download PNG
            </button>
          )}
        </div>
      </ToolCard>
    </ToolShell>
  );
}
