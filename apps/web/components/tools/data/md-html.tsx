"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function markdownToHtml(md: string): string {
  let html = md;
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
  html = html.replace(/`(.+?)`/g, "<code>$1</code>");
  html = html.replace(/^\- (.+)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>\n${m}</ul>\n`);
  html = html.replace(/^\d+\. (.+)$/gm, "<li>$1</li>");
  html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
  html = html.replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>");
  html = html.replace(/^---$/gm, "<hr />");
  html = html.replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" />');
  const lines = html.split("\n");
  const result: string[] = [];
  for (const line of lines) {
    if (line.trim() && !line.match(/^<(h[1-6]|ul|ol|li|blockquote|hr|pre|code|table|img)/)) {
      result.push(`<p>${line}</p>`);
    } else {
      result.push(line);
    }
  }
  return result.join("\n");
}

function htmlToMarkdown(html: string): string {
  let md = html;
  md = md.replace(/<h1>(.*?)<\/h1>/gi, "# $1");
  md = md.replace(/<h2>(.*?)<\/h2>/gi, "## $1");
  md = md.replace(/<h3>(.*?)<\/h3>/gi, "### $1");
  md = md.replace(/<strong>(.*?)<\/strong>/gi, "**$1**");
  md = md.replace(/<b>(.*?)<\/b>/gi, "**$1**");
  md = md.replace(/<em>(.*?)<\/em>/gi, "*$1*");
  md = md.replace(/<i>(.*?)<\/i>/gi, "*$1*");
  md = md.replace(/<code>(.*?)<\/code>/gi, "`$1`");
  md = md.replace(/<a href="(.*?)">(.*?)<\/a>/gi, "[$2]($1)");
  md = md.replace(/<img src="(.*?)" alt="(.*?)".*?\/>/gi, "![$2]($1)");
  md = md.replace(/<li>(.*?)<\/li>/gi, "- $1");
  md = md.replace(/<blockquote>(.*?)<\/blockquote>/gi, "> $1");
  md = md.replace(/<hr\s*\/?>/gi, "---");
  md = md.replace(/<p>(.*?)<\/p>/gi, "$1\n");
  md = md.replace(/<\/?(?:ul|ol|div|span|br|table|thead|tbody|tr|td|th)>/gi, "");
  md = md.replace(/\n{3,}/g, "\n\n");
  return md.trim();
}

export default function MdHtmlTool() {
  const [mode, setMode] = useState<"md-to-html" | "html-to-md">("md-to-html");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const convert = () => {
    try {
      if (mode === "md-to-html") {
        setOutput(markdownToHtml(input));
      } else {
        setOutput(htmlToMarkdown(input));
      }
    } catch (e: any) {
      setOutput(`Error: ${e.message}`);
    }
  };

  return (
    <ToolShell
      title="Markdown / HTML Converter"
      description="Convert between Markdown and HTML"
      icon={<FileCode className="h-6 w-6" />}
    >
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="md-to-html">Markdown to HTML</TabsTrigger>
          <TabsTrigger value="html-to-md">HTML to Markdown</TabsTrigger>
        </TabsList>
      </Tabs>

      <ToolCard title="Input">
        <textarea
          className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none"
          placeholder={mode === "md-to-html" ? "Enter Markdown..." : "Enter HTML..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button onClick={convert} className="mt-2">Convert</Button>
      </ToolCard>

      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2">
            <CopyButton value={output} />
          </div>
          <pre className="font-mono text-sm whitespace-pre-wrap break-all">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
