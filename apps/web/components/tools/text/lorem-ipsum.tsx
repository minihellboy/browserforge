"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { AlignLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const WORDS = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum".split(" ");

function generateWords(count: number): string {
  const result: string[] = [];
  for (let i = 0; i < count; i++) result.push(WORDS[i % WORDS.length]);
  return result.join(" ");
}

function generateSentences(count: number): string {
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    const wordCount = 8 + Math.floor(Math.random() * 12);
    const sentence = generateWords(wordCount);
    result.push(sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".");
  }
  return result.join(" ");
}

function generateParagraphs(count: number): string {
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    const sentenceCount = 3 + Math.floor(Math.random() * 5);
    result.push(generateSentences(sentenceCount));
  }
  return result.join("\n\n");
}

export default function LoremIpsumTool() {
  const [type, setType] = useState<"words" | "sentences" | "paragraphs">("paragraphs");
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState("");

  const generate = () => {
    let text = "";
    if (type === "words") text = generateWords(count);
    else if (type === "sentences") text = generateSentences(count);
    else text = generateParagraphs(count);

    if (startWithLorem && !text.toLowerCase().startsWith("lorem")) {
      text = "Lorem ipsum dolor sit amet, " + text;
    }
    setOutput(text);
  };

  return (
    <ToolShell title="Lorem Ipsum Generator" description="Generate placeholder text" icon={<AlignLeft className="h-6 w-6" />}>
      <ToolCard title="Options">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Generate:</label>
            <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-20 bg-secondary rounded px-2 py-1 text-sm" />
          </div>
          <select className="bg-secondary rounded px-2 py-1 text-sm" value={type} onChange={(e) => setType(e.target.value as any)}>
            <option value="words">Words</option>
            <option value="sentences">Sentences</option>
            <option value="paragraphs">Paragraphs</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={startWithLorem} onChange={(e) => setStartWithLorem(e.target.checked)} className="rounded" />
            Start with "Lorem ipsum"
          </label>
          <Button onClick={generate}>Generate</Button>
        </div>
      </ToolCard>

      {output && (
        <ToolCard title="Generated Text">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <p className="text-sm whitespace-pre-wrap">{output}</p>
        </ToolCard>
      )}
    </ToolShell>
  );
}
