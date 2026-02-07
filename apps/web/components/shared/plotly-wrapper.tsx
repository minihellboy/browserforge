"use client";
import { useMemo } from "react";
import dynamic from "next/dynamic";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

interface PlotlyWrapperProps {
  data: any[];
  layout?: Partial<any>;
  config?: Partial<any>;
  className?: string;
}

export default function PlotlyWrapper({ data, layout = {}, config = {}, className }: PlotlyWrapperProps) {
  const darkLayout = useMemo(() => ({
    paper_bgcolor: "transparent",
    plot_bgcolor: "transparent",
    font: { color: "#ededed", family: "JetBrains Mono, monospace", size: 12 },
    xaxis: { gridcolor: "#272730", zerolinecolor: "#272730", ...layout.xaxis },
    yaxis: { gridcolor: "#272730", zerolinecolor: "#272730", ...layout.yaxis },
    margin: { l: 50, r: 20, t: 40, b: 40, ...layout.margin },
    legend: { font: { color: "#ededed" }, ...layout.legend },
    ...layout,
  }), [layout]);

  const defaultConfig = useMemo(() => ({
    responsive: true,
    displayModeBar: true,
    modeBarButtonsToAdd: ["toImage" as const],
    toImageButtonOptions: { format: "png" as const, filename: "chart", scale: 2 },
    ...config,
  }), [config]);

  return (
    <div className={className}>
      <Plot
        data={data}
        layout={darkLayout}
        config={defaultConfig}
        useResizeHandler
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
