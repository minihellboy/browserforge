"use client";

import { useState, useMemo } from "react";
import { ToolShell, ToolCard } from "@/components/shared/tool-shell";
import { CopyButton } from "@/components/shared/copy-button";
import { Grid3X3, Plus, Minus } from "lucide-react";
import * as math from "mathjs";

type Op = "add" | "subtract" | "multiply" | "transpose_a" | "transpose_b" | "inverse_a" | "determinant_a" | "eigenvalues_a";

function createMatrix(rows: number, cols: number): string[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => "0"));
}

function parseMatrix(grid: string[][]): math.Matrix {
  return math.matrix(grid.map((row) => row.map((c) => Number(c) || 0)));
}

export default function MatrixCalculator() {
  const [rowsA, setRowsA] = useState(3);
  const [colsA, setColsA] = useState(3);
  const [rowsB, setRowsB] = useState(3);
  const [colsB, setColsB] = useState(3);
  const [gridA, setGridA] = useState(() => createMatrix(3, 3));
  const [gridB, setGridB] = useState(() => createMatrix(3, 3));
  const [op, setOp] = useState<Op>("add");

  const updateCell = (grid: string[][], setGrid: React.Dispatch<React.SetStateAction<string[][]>>, r: number, c: number, val: string) => {
    const copy = grid.map((row) => [...row]);
    copy[r][c] = val;
    setGrid(copy);
  };

  const resizeGrid = (setGrid: React.Dispatch<React.SetStateAction<string[][]>>, newRows: number, newCols: number) => {
    setGrid((prev) => {
      const g: string[][] = [];
      for (let r = 0; r < newRows; r++) {
        const row: string[] = [];
        for (let c = 0; c < newCols; c++) {
          row.push(prev[r]?.[c] ?? "0");
        }
        g.push(row);
      }
      return g;
    });
  };

  const result = useMemo(() => {
    try {
      const A = parseMatrix(gridA);
      const B = parseMatrix(gridB);
      switch (op) {
        case "add": return { label: "A + B", value: math.format(math.add(A, B)) };
        case "subtract": return { label: "A - B", value: math.format(math.subtract(A, B)) };
        case "multiply": return { label: "A * B", value: math.format(math.multiply(A, B)) };
        case "transpose_a": return { label: "A^T", value: math.format(math.transpose(A)) };
        case "transpose_b": return { label: "B^T", value: math.format(math.transpose(B)) };
        case "inverse_a": return { label: "A^(-1)", value: math.format(math.inv(A), { precision: 6 }) };
        case "determinant_a": return { label: "det(A)", value: String(math.det(A)) };
        case "eigenvalues_a": {
          const eig = math.eigs(A);
          return { label: "eigenvalues(A)", value: math.format(eig.values, { precision: 6 }) };
        }
        default: return null;
      }
    } catch (e: unknown) {
      return { label: "Error", value: e instanceof Error ? e.message : "Calculation error" };
    }
  }, [gridA, gridB, op]);

  const ops: { id: Op; label: string }[] = [
    { id: "add", label: "A + B" },
    { id: "subtract", label: "A - B" },
    { id: "multiply", label: "A x B" },
    { id: "transpose_a", label: "Transpose A" },
    { id: "transpose_b", label: "Transpose B" },
    { id: "inverse_a", label: "Inverse A" },
    { id: "determinant_a", label: "det(A)" },
    { id: "eigenvalues_a", label: "Eigenvalues A" },
  ];

  function MatrixGrid({ label, grid, setGrid, rows, cols, setRows, setCols }: {
    label: string; grid: string[][]; setGrid: React.Dispatch<React.SetStateAction<string[][]>>;
    rows: number; cols: number; setRows: (n: number) => void; setCols: (n: number) => void;
  }) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-sm">{label}</span>
          <div className="flex items-center gap-2 text-xs">
            <span>Rows</span>
            <button onClick={() => { if (rows > 1) { setRows(rows - 1); resizeGrid(setGrid, rows - 1, cols); }}} className="p-0.5 rounded bg-secondary"><Minus className="h-3 w-3" /></button>
            <span className="font-mono w-4 text-center">{rows}</span>
            <button onClick={() => { if (rows < 8) { setRows(rows + 1); resizeGrid(setGrid, rows + 1, cols); }}} className="p-0.5 rounded bg-secondary"><Plus className="h-3 w-3" /></button>
            <span className="ml-2">Cols</span>
            <button onClick={() => { if (cols > 1) { setCols(cols - 1); resizeGrid(setGrid, rows, cols - 1); }}} className="p-0.5 rounded bg-secondary"><Minus className="h-3 w-3" /></button>
            <span className="font-mono w-4 text-center">{cols}</span>
            <button onClick={() => { if (cols < 8) { setCols(cols + 1); resizeGrid(setGrid, rows, cols + 1); }}} className="p-0.5 rounded bg-secondary"><Plus className="h-3 w-3" /></button>
          </div>
        </div>
        <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, 60px)` }}>
          {grid.map((row, r) =>
            row.map((cell, c) => (
              <input
                key={`${r}-${c}`}
                className="w-[60px] bg-background border border-border rounded px-1 py-1 font-mono text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500"
                value={cell}
                onChange={(e) => updateCell(grid, setGrid, r, c, e.target.value)}
              />
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <ToolShell title="Matrix Calculator" description="Perform matrix operations: add, multiply, transpose, inverse, determinant, eigenvalues" icon={<Grid3X3 className="h-6 w-6" />}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ToolCard title="Matrix A">
          <MatrixGrid label="A" grid={gridA} setGrid={setGridA} rows={rowsA} cols={colsA} setRows={setRowsA} setCols={setColsA} />
        </ToolCard>
        <ToolCard title="Matrix B">
          <MatrixGrid label="B" grid={gridB} setGrid={setGridB} rows={rowsB} cols={colsB} setRows={setRowsB} setCols={setColsB} />
        </ToolCard>
      </div>

      <ToolCard title="Operation">
        <div className="flex flex-wrap gap-2">
          {ops.map((o) => (
            <button key={o.id} onClick={() => setOp(o.id)} className={`font-mono text-sm px-3 py-1.5 rounded-lg transition-colors ${op === o.id ? "bg-green-500 text-white" : "bg-secondary hover:bg-secondary/80 text-foreground"}`}>
              {o.label}
            </button>
          ))}
        </div>
      </ToolCard>

      {result && (
        <ToolCard title={`Result: ${result.label}`}>
          <div className="flex items-start justify-between">
            <pre className="font-mono text-sm whitespace-pre-wrap break-all text-green-400">{result.value}</pre>
            <CopyButton value={result.value} />
          </div>
        </ToolCard>
      )}
    </ToolShell>
  );
}
