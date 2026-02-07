"use client";
import { useEffect, useRef } from "react";
import * as katex from "katex";
import "katex/dist/katex.min.css";

export default function LaTeXRenderer({ math, display = false }: { math: string; display?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(math, ref.current, { displayMode: display, throwOnError: false });
      } catch {}
    }
  }, [math, display]);
  return <div ref={ref} />;
}
