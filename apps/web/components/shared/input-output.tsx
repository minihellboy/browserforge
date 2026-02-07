"use client";

import React from "react";
import { ArrowRight, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface InputOutputProps {
  inputLabel?: string;
  outputLabel?: string;
  inputContent: React.ReactNode;
  outputContent: React.ReactNode;
  vertical?: boolean;
  className?: string;
}

export function InputOutput({
  inputLabel = "Input",
  outputLabel = "Output",
  inputContent,
  outputContent,
  vertical = false,
  className,
}: InputOutputProps) {
  return (
    <div
      className={cn(
        "gap-4",
        vertical ? "flex flex-col" : "grid grid-cols-1 lg:grid-cols-2",
        className
      )}
    >
      {/* Input pane */}
      <div className="space-y-2">
        <label className="terminal-label">
          {inputLabel}
        </label>
        <div className="glass rounded-lg p-4 min-h-[200px]">{inputContent}</div>
      </div>

      {/* Arrow */}
      <div
        className={cn(
          "flex items-center justify-center",
          vertical ? "py-1" : "hidden lg:flex"
        )}
      >
        {vertical ? (
          <ArrowDown className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ArrowRight className="h-5 w-5 text-muted-foreground" />
        )}
      </div>

      {/* Output pane */}
      <div className="space-y-2">
        <label className="terminal-label">
          {outputLabel}
        </label>
        <div className="glass rounded-lg p-4 min-h-[200px]">{outputContent}</div>
      </div>
    </div>
  );
}
