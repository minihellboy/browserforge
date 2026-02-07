"use client";

import { useCallback, useState, useRef } from "react";
import { Upload, X, FileIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatFileSize } from "@/lib/utils";

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number;
  label?: string;
  description?: string;
  className?: string;
  multiple?: boolean;
  onMultipleFiles?: (files: File[]) => void;
  currentFile?: File | null;
  onClear?: () => void;
}

export function FileDropzone({
  onFileSelect,
  accept,
  maxSize,
  label = "Drop file here or click to browse",
  description,
  className,
  multiple = false,
  onMultipleFiles,
  currentFile,
  onClear,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback(
    (file: File): boolean => {
      if (maxSize && file.size > maxSize) {
        setError(`File too large. Max size: ${formatFileSize(maxSize)}`);
        return false;
      }
      setError(null);
      return true;
    },
    [maxSize]
  );

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      if (multiple && onMultipleFiles) {
        const validFiles = Array.from(files).filter(validateFile);
        if (validFiles.length > 0) onMultipleFiles(validFiles);
      } else {
        const file = files[0];
        if (validateFile(file)) onFileSelect(file);
      }
    },
    [multiple, onMultipleFiles, onFileSelect, validateFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return (
    <div className={cn("w-full", className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 transition-all duration-200 cursor-pointer",
          isDragging
            ? "border-green-500 bg-green-500/5"
            : "border-border hover:border-green-500/50 hover:bg-card/50",
          currentFile && "border-green-500/30 bg-green-500/5"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        {currentFile ? (
          <div className="flex items-center gap-3">
            <FileIcon className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm font-medium">{currentFile.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(currentFile.size)}
              </p>
            </div>
            {onClear && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="p-1 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <>
            <Upload
              className={cn(
                "h-10 w-10 transition-colors",
                isDragging ? "text-green-500" : "text-muted-foreground"
              )}
            />
            <div className="text-center">
              <p className="text-sm font-medium">{label}</p>
              {description && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
          </>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
