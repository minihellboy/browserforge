"use client";

import { useState, useRef } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const MORSE_MAP: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
  "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", "_": "..--.-",
  '"': ".-..-.", "$": "...-..-", "@": ".--.-.",
};

const REVERSE_MORSE = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

function textToMorse(text: string): string {
  return text.toUpperCase().split("").map((c) => {
    if (c === " ") return "/";
    return MORSE_MAP[c] || "";
  }).filter(Boolean).join(" ");
}

function morseToText(morse: string): string {
  return morse.split(" / ").map((word) =>
    word.split(" ").map((code) => REVERSE_MORSE[code] || "").join("")
  ).join(" ");
}

export default function MorseTool() {
  const [mode, setMode] = useState<"text-to-morse" | "morse-to-text">("text-to-morse");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [playing, setPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const convert = () => {
    setOutput(mode === "text-to-morse" ? textToMorse(input) : morseToText(input));
  };

  const playMorse = async () => {
    const morseStr = mode === "text-to-morse" ? output : textToMorse(morseToText(input));
    if (!morseStr) return;

    setPlaying(true);
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const dotDuration = 0.08;
    let time = ctx.currentTime;

    for (const char of morseStr) {
      if (char === ".") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 600;
        gain.gain.value = 0.3;
        osc.start(time);
        osc.stop(time + dotDuration);
        time += dotDuration * 2;
      } else if (char === "-") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 600;
        gain.gain.value = 0.3;
        osc.start(time);
        osc.stop(time + dotDuration * 3);
        time += dotDuration * 4;
      } else if (char === " ") {
        time += dotDuration * 3;
      } else if (char === "/") {
        time += dotDuration * 7;
      }
    }

    setTimeout(() => {
      setPlaying(false);
      ctx.close();
    }, (time - ctx.currentTime) * 1000);
  };

  return (
    <ToolShell title="Morse Code Converter" description="Convert text to Morse code with audio playback" icon={<Radio className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="text-to-morse">Text to Morse</TabsTrigger>
          <TabsTrigger value="morse-to-text">Morse to Text</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[120px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "text-to-morse" ? "SOS" : "... --- ..."} />
        <div className="flex gap-2 mt-2">
          <Button onClick={convert}>Convert</Button>
          {output && <Button variant="secondary" onClick={playMorse} disabled={playing}>{playing ? "Playing..." : "Play Audio"}</Button>}
        </div>
      </ToolCard>
      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-lg whitespace-pre-wrap tracking-wider">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
