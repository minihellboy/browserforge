import { ToolCategory, type ToolDefinition } from "./types";
import { lazy } from "react";

// Plot Tool Components (lazy loaded)
const LineChart = lazy(() => import("@/components/tools/plot/line-chart"));
const BarChart = lazy(() => import("@/components/tools/plot/bar-chart"));
const ScatterPlot = lazy(() => import("@/components/tools/plot/scatter-plot"));
const PieChart = lazy(() => import("@/components/tools/plot/pie-chart"));
const Histogram = lazy(() => import("@/components/tools/plot/histogram"));
const BoxPlot = lazy(() => import("@/components/tools/plot/box-plot"));
const Heatmap = lazy(() => import("@/components/tools/plot/heatmap"));
const FunctionPlotter = lazy(() => import("@/components/tools/plot/function-plotter"));
const MermaidEditor = lazy(() => import("@/components/tools/plot/mermaid-editor"));
const RadarChart = lazy(() => import("@/components/tools/plot/radar-chart"));
const Treemap = lazy(() => import("@/components/tools/plot/treemap"));
const DataVisualizer = lazy(() => import("@/components/tools/plot/data-visualizer"));
const AsciiChart = lazy(() => import("@/components/tools/plot/ascii-chart"));

export const plotTools: ToolDefinition[] = [
  {
    id: "line-chart",
    name: "Line Chart",
    description: "Build line charts from CSV data with multiple series support",
    category: ToolCategory.PLOT,
    icon: "LineChart",
    tags: ["line", "chart", "plot", "csv", "series", "graph"],
    component: LineChart,
  },
  {
    id: "bar-chart",
    name: "Bar Chart",
    description: "Build bar charts with grouped or stacked layout options",
    category: ToolCategory.PLOT,
    icon: "BarChart3",
    tags: ["bar", "chart", "plot", "grouped", "stacked"],
    component: BarChart,
  },
  {
    id: "scatter-plot",
    name: "Scatter Plot",
    description: "Build scatter plots with optional linear regression trend lines",
    category: ToolCategory.PLOT,
    icon: "Circle",
    tags: ["scatter", "plot", "trend", "regression", "xy"],
    component: ScatterPlot,
  },
  {
    id: "pie-chart",
    name: "Pie / Donut Chart",
    description: "Build pie and donut charts with customizable slices",
    category: ToolCategory.PLOT,
    icon: "PieChart",
    tags: ["pie", "donut", "chart", "percentage", "proportion"],
    component: PieChart,
  },
  {
    id: "histogram",
    name: "Histogram",
    description: "Build histograms from numerical data with adjustable bins",
    category: ToolCategory.PLOT,
    icon: "BarChart4",
    tags: ["histogram", "distribution", "bins", "frequency"],
    component: Histogram,
  },
  {
    id: "box-plot",
    name: "Box Plot",
    description: "Build box plots to compare distributions across groups",
    category: ToolCategory.PLOT,
    icon: "BoxSelect",
    tags: ["box", "plot", "whisker", "quartile", "distribution"],
    component: BoxPlot,
  },
  {
    id: "heatmap",
    name: "Heatmap",
    description: "Build heatmaps from matrix data with color scale options",
    category: ToolCategory.PLOT,
    icon: "Grid3X3",
    tags: ["heatmap", "matrix", "color", "scale", "grid"],
    component: Heatmap,
  },
  {
    id: "function-plotter",
    name: "Function Plotter",
    description: "Plot mathematical functions using mathjs expressions",
    category: ToolCategory.PLOT,
    icon: "FunctionSquare",
    tags: ["function", "math", "plot", "equation", "graph", "sin", "cos"],
    component: FunctionPlotter,
  },
  {
    id: "mermaid-editor",
    name: "Mermaid Editor",
    description: "Create flowcharts, sequence diagrams, and more with Mermaid syntax",
    category: ToolCategory.PLOT,
    icon: "GitBranch",
    tags: ["mermaid", "diagram", "flowchart", "sequence", "gantt", "svg"],
    component: MermaidEditor,
  },
  {
    id: "radar-chart",
    name: "Radar Chart",
    description: "Build radar / spider charts for multi-axis comparison",
    category: ToolCategory.PLOT,
    icon: "Radar",
    tags: ["radar", "spider", "chart", "polar", "comparison"],
    component: RadarChart,
  },
  {
    id: "treemap",
    name: "Treemap",
    description: "Build treemap visualizations from hierarchical data",
    category: ToolCategory.PLOT,
    icon: "LayoutGrid",
    tags: ["treemap", "hierarchy", "nested", "proportion"],
    component: Treemap,
  },
  {
    id: "data-visualizer",
    name: "Data Visualizer",
    description: "Auto-visualize CSV data with chart type suggestions",
    category: ToolCategory.PLOT,
    icon: "Eye",
    tags: ["csv", "data", "visualize", "auto", "chart", "upload"],
    component: DataVisualizer,
  },
  {
    id: "ascii-chart",
    name: "ASCII Chart",
    description: "Generate ASCII line charts for terminal use",
    category: ToolCategory.PLOT,
    icon: "Terminal",
    tags: ["ascii", "chart", "terminal", "text", "console"],
    component: AsciiChart,
  },
];
