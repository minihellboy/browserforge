"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { ToolLayout } from "@/components/shared/tool-layout";
import { getToolById } from "@/lib/registry/tools";
import { Wrench, Loader2 } from "lucide-react";

function ToolLoading() {
  return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="h-8 w-8 animate-spin text-green-500" />
    </div>
  );
}

export default function ToolPage() {
  const params = useParams();
  const toolId = params.tool as string;
  const tool = getToolById(toolId);

  if (!tool) {
    return (
      <div className="text-center py-20 space-y-4">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[hsl(var(--surface-2))] border border-border">
            <Wrench className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>
        <h1 className="text-2xl font-mono font-bold">Tool not found</h1>
        <p className="text-muted-foreground font-mono text-sm">
          $ error: tool not found or coming soon
        </p>
      </div>
    );
  }

  const ToolComponent = tool.component;

  return (
    <ToolLayout tool={tool}>
      {ToolComponent ? (
        <Suspense fallback={<ToolLoading />}>
          <ToolComponent />
        </Suspense>
      ) : (
        <div className="text-center py-12 space-y-3">
          <p className="text-muted-foreground font-mono text-sm">
            $ status: building... check back soon
          </p>
        </div>
      )}
    </ToolLayout>
  );
}
