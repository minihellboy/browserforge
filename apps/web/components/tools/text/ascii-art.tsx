"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Type } from "lucide-react";
import { Button } from "@/components/ui/button";

// Simple block font implementation (no external dependency needed)
const BLOCK_FONT: Record<string, string[]> = {
  A: ["  ##  ", " #  # ", "#    #", "######", "#    #", "#    #"],
  B: ["##### ", "#    #", "##### ", "#    #", "#    #", "##### "],
  C: [" #####", "#     ", "#     ", "#     ", "#     ", " #####"],
  D: ["#### ", "#   #", "#   #", "#   #", "#   #", "#### "],
  E: ["######", "#     ", "####  ", "#     ", "#     ", "######"],
  F: ["######", "#     ", "####  ", "#     ", "#     ", "#     "],
  G: [" #####", "#     ", "#  ###", "#    #", "#    #", " #####"],
  H: ["#    #", "#    #", "######", "#    #", "#    #", "#    #"],
  I: ["######", "  ##  ", "  ##  ", "  ##  ", "  ##  ", "######"],
  J: ["  ####", "    # ", "    # ", "    # ", "#   # ", " ###  "],
  K: ["#   # ", "#  #  ", "###   ", "#  #  ", "#   # ", "#    #"],
  L: ["#     ", "#     ", "#     ", "#     ", "#     ", "######"],
  M: ["#    #", "##  ##", "# ## #", "#    #", "#    #", "#    #"],
  N: ["#    #", "##   #", "# #  #", "#  # #", "#   ##", "#    #"],
  O: [" #### ", "#    #", "#    #", "#    #", "#    #", " #### "],
  P: ["##### ", "#    #", "##### ", "#     ", "#     ", "#     "],
  Q: [" #### ", "#    #", "#    #", "#  # #", "#   # ", " ### #"],
  R: ["##### ", "#    #", "##### ", "#  #  ", "#   # ", "#    #"],
  S: [" #####", "#     ", " #### ", "     #", "     #", "##### "],
  T: ["######", "  ##  ", "  ##  ", "  ##  ", "  ##  ", "  ##  "],
  U: ["#    #", "#    #", "#    #", "#    #", "#    #", " #### "],
  V: ["#    #", "#    #", "#    #", " #  # ", " #  # ", "  ##  "],
  W: ["#    #", "#    #", "#    #", "# ## #", "##  ##", "#    #"],
  X: ["#    #", " #  # ", "  ##  ", "  ##  ", " #  # ", "#    #"],
  Y: ["#    #", " #  # ", "  ##  ", "  ##  ", "  ##  ", "  ##  "],
  Z: ["######", "    # ", "   #  ", "  #   ", " #    ", "######"],
  " ": ["      ", "      ", "      ", "      ", "      ", "      "],
  "0": [" #### ", "#   ##", "#  # #", "# #  #", "##   #", " #### "],
  "1": ["  #   ", " ##   ", "  #   ", "  #   ", "  #   ", "######"],
  "!": ["  ##  ", "  ##  ", "  ##  ", "  ##  ", "      ", "  ##  "],
};

function textToAscii(text: string): string {
  const upper = text.toUpperCase();
  const lines: string[] = ["", "", "", "", "", ""];
  for (const char of upper) {
    const font = BLOCK_FONT[char] || BLOCK_FONT[" "];
    for (let i = 0; i < 6; i++) {
      lines[i] += (font[i] || "      ") + " ";
    }
  }
  return lines.join("\n");
}

export default function AsciiArtTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const generate = () => {
    setOutput(textToAscii(input));
  };

  return (
    <ToolShell title="ASCII Art Generator" description="Convert text to ASCII art" icon={<Type className="h-6 w-6" />}>
      <ToolCard title="Input">
        <div className="flex gap-2">
          <input className="flex-1 bg-secondary rounded px-3 py-2 text-sm" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text..." maxLength={20} />
          <Button onClick={generate}>Generate</Button>
        </div>
      </ToolCard>

      {output && (
        <ToolCard title="ASCII Art">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-xs leading-tight whitespace-pre overflow-x-auto">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
