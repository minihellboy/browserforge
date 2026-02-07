"use client";

import { useState } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

function xmlToJson(xml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "text/xml");
  const errorNode = doc.querySelector("parsererror");
  if (errorNode) throw new Error("Invalid XML: " + errorNode.textContent);

  function nodeToObj(node: Element): any {
    const obj: any = {};
    if (node.attributes.length > 0) {
      obj["@attributes"] = {};
      for (let i = 0; i < node.attributes.length; i++) {
        const attr = node.attributes[i];
        obj["@attributes"][attr.name] = attr.value;
      }
    }
    for (let i = 0; i < node.childNodes.length; i++) {
      const child = node.childNodes[i];
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent?.trim();
        if (text) {
          if (Object.keys(obj).length === 0) return text;
          obj["#text"] = text;
        }
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const childObj = nodeToObj(child as Element);
        const name = child.nodeName;
        if (obj[name]) {
          if (!Array.isArray(obj[name])) obj[name] = [obj[name]];
          obj[name].push(childObj);
        } else {
          obj[name] = childObj;
        }
      }
    }
    return obj;
  }

  const root = doc.documentElement;
  const result = { [root.nodeName]: nodeToObj(root) };
  return JSON.stringify(result, null, 2);
}

function jsonToXml(jsonStr: string): string {
  const obj = JSON.parse(jsonStr);
  return objToXml(obj, 0);
}

function objToXml(obj: any, indent: number): string {
  const prefix = "  ".repeat(indent);
  if (typeof obj === "string" || typeof obj === "number" || typeof obj === "boolean") {
    return String(obj);
  }
  if (obj === null || obj === undefined) return "";
  if (Array.isArray(obj)) {
    return obj.map((item) => objToXml(item, indent)).join("\n");
  }

  const lines: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (key === "@attributes" || key === "#text") continue;
    const attrs = typeof value === "object" && value !== null && !Array.isArray(value) && value["@attributes"]
      ? " " + Object.entries(value["@attributes"] as Record<string, string>).map(([k, v]) => `${k}="${v}"`).join(" ")
      : "";

    if (Array.isArray(value)) {
      for (const item of value) {
        const inner = objToXml(item, indent + 1);
        if (inner.includes("\n") || inner.includes("<")) {
          lines.push(`${prefix}<${key}${attrs}>\n${inner}\n${prefix}</${key}>`);
        } else {
          lines.push(`${prefix}<${key}${attrs}>${inner}</${key}>`);
        }
      }
    } else if (typeof value === "object" && value !== null) {
      const text = (value as any)["#text"] || "";
      const childContent = objToXml(
        Object.fromEntries(Object.entries(value as object).filter(([k]) => k !== "@attributes" && k !== "#text")),
        indent + 1
      );
      const inner = text + childContent;
      if (inner.trim()) {
        if (inner.includes("\n") || inner.includes("<")) {
          lines.push(`${prefix}<${key}${attrs}>\n${inner}\n${prefix}</${key}>`);
        } else {
          lines.push(`${prefix}<${key}${attrs}>${inner}</${key}>`);
        }
      } else {
        lines.push(`${prefix}<${key}${attrs} />`);
      }
    } else {
      lines.push(`${prefix}<${key}${attrs}>${String(value)}</${key}>`);
    }
  }
  return lines.join("\n");
}

export default function XmlJsonTool() {
  const [mode, setMode] = useState<"xml-to-json" | "json-to-xml">("xml-to-json");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const convert = () => {
    setError("");
    try {
      setOutput(mode === "xml-to-json" ? xmlToJson(input) : '<?xml version="1.0" encoding="UTF-8"?>\n' + jsonToXml(JSON.parse(input)));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  return (
    <ToolShell title="XML / JSON Converter" description="Convert between XML and JSON" icon={<ArrowLeftRight className="h-6 w-6" />}>
      <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
        <TabsList>
          <TabsTrigger value="xml-to-json">XML to JSON</TabsTrigger>
          <TabsTrigger value="json-to-xml">JSON to XML</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToolCard title="Input">
        <textarea className="w-full min-h-[200px] bg-transparent font-mono text-sm resize-y focus:outline-none" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "xml-to-json" ? "<root><item>value</item></root>" : '{"root": {"item": "value"}}'} />
        <Button onClick={convert} className="mt-2">Convert</Button>
      </ToolCard>
      {error && <div className="text-destructive text-sm p-3 glass rounded-lg">{error}</div>}
      {output && (
        <ToolCard title="Output">
          <div className="flex justify-end mb-2"><CopyButton value={output} /></div>
          <pre className="font-mono text-sm whitespace-pre-wrap">{output}</pre>
        </ToolCard>
      )}
    </ToolShell>
  );
}
