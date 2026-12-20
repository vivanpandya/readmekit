"use client";

import { useRef, useState } from "react";
import {
  ClipboardPaste,
  Upload,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Trash2,
  Table2,
} from "lucide-react";

type InputFormat = "CSV" | "TSV" | "HTML" | "Text" | "Unknown";

interface TableInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  onLoadSample?: () => void;
  disabled?: boolean;
  className?: string;
  maxFileSizeMB?: number;
}

const SAMPLE_DATA = `Name,Role,Location,Experience
Vivan,Developer,Gandhinagar,2
Alex,Designer,London,3
Sam,Engineer,Toronto,4`;

const detectInputFormat = (content: string): InputFormat => {
  const trimmed = content.trim();

  if (!trimmed) return "Unknown";

  if (/<table[\s>]/i.test(trimmed)) {
    return "HTML";
  }

  const lines = trimmed.split(/\r?\n/);
  const firstLine = lines[0];

  if (firstLine.includes("\t")) {
    return "TSV";
  }

  if (firstLine.includes(",")) {
    return "CSV";
  }

  if (firstLine.includes("|")) {
    return "Text";
  }

  return "Unknown";
};

const getRowCount = (content: string): number => {
  return content.trim() ? content.trim().split(/\r?\n/).length : 0;
};

export default function TableInput({
  value,
  onChange,
  onClear,
  onLoadSample,
  disabled = false,
  className = "",
  maxFileSizeMB = 20,
}: TableInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileError, setFileError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const inputFormat = detectInputFormat(value);

  const rowCount = getRowCount(value);
  const characterCount = value.length;

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileError(null);

    const allowedExtensions = [".csv", ".tsv", ".txt"];

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setFileError("Unsupported file format. Please upload a CSV, TSV or TXT file.");

      event.target.value = "";
      return;
    }

    if (file.size > maxFileSizeMB * 1024 * 1024) {
      setFileError(`File size exceeds the ${maxFileSizeMB} MB limit.`);

      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const content = reader.result;

      if (typeof content !== "string") {
        setFileError("Unable to read this file.");
        return;
      }

      onChange(content);
      setFileName(file.name);
    };

    reader.onerror = () => {
      setFileError("An error occurred while reading the file.");
    };

    reader.readAsText(file);
    event.target.value = "";
  };

  const handleClear = () => {
    onChange("");
    setFileError(null);
    setFileName(null);
    onClear?.();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleLoadSample = () => {
    onChange(SAMPLE_DATA);
    setFileName(null);
    setFileError(null);
    onLoadSample?.();
  };

  const formatStyles: Record<InputFormat, string> = {
    CSV: "border-privacy/20 bg-privacy/10 text-privacy",
    TSV: "border-privacy/20 bg-privacy/10 text-privacy",
    HTML: "border-primary/20 bg-primary/10 text-primary",
    Text: "border-[#D29922]/20 bg-[#D29922]/10 text-[#D29922]",
    Unknown: "border-border bg-canvas text-[#8B949E]",
  };

  return (
    <section className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Table2 size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">Table Input</h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">Paste or upload your tabular data.</p>
          </div>
        </div>

        {value.trim() && (
          <span
            className={`rounded-md border px-2.5 py-1 text-xs font-medium ${formatStyles[inputFormat]}`}
          >
            {inputFormat} detected
          </span>
        )}
      </div>

      <div className="space-y-4 p-5">
        {/* Input Instructions */}
        <div className="rounded-lg border border-border bg-canvas p-3">
          <div className="flex items-start gap-2">
            <ClipboardPaste size={16} className="mt-0.5 shrink-0 text-primary" />

            <div>
              <p className="text-xs font-medium text-[#E6EDF3]">Paste your data</p>

              <p className="mt-1 text-xs leading-5 text-[#8B949E]">
                Supports CSV, TSV, Excel spreadsheet cells copied as text, HTML tables and
                pipe-separated data.
              </p>
            </div>
          </div>
        </div>

        {/* Textarea */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="table-data-input" className="text-xs font-medium text-[#E6EDF3]">
              Your data
            </label>

            <span className="text-[11px] text-[#8B949E]">Paste or type your content</span>
          </div>

          <textarea
            id="table-data-input"
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
              setFileName(null);
              setFileError(null);
            }}
            disabled={disabled}
            spellCheck={false}
            placeholder={`Name,Role,Location
Vivan,Developer,Gandhinagar
Alex,Designer,London
Sam,Engineer,Toronto`}
            className="min-h-60 w-full resize-y rounded-lg border border-border bg-canvas p-4 font-mono text-xs leading-6 text-[#E6EDF3] outline-none transition placeholder:text-[#484F58] focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[#8B949E]">
              {characterCount.toLocaleString()} characters
            </span>

            <span className="text-[11px] text-[#8B949E]">{rowCount} rows detected</span>
          </div>
        </div>

        {/* File Upload */}
        <div className="rounded-lg border border-dashed border-border bg-canvas p-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
            onChange={handleFileUpload}
            disabled={disabled}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center gap-2 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface text-[#8B949E]">
              <Upload size={19} />
            </div>

            <div>
              <p className="text-xs font-medium text-[#E6EDF3]">Upload a data file</p>

              <p className="mt-1 text-[11px] text-[#8B949E]">
                CSV, TSV or TXT · Maximum {maxFileSizeMB} MB
              </p>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className="mt-1 flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-[#E6EDF3] transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FileSpreadsheet size={14} />
              Browse files
            </button>

            {fileName && (
              <div className="mt-2 flex items-center gap-2 text-xs text-privacy">
                <CheckCircle2 size={14} />
                {fileName}
              </div>
            )}
          </div>
        </div>

        {/* Error */}
        {fileError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />

            <p className="text-xs leading-5 text-red-400">{fileError}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleLoadSample}
            disabled={disabled}
            className="flex items-center gap-2 rounded-lg border border-border bg-canvas px-3 py-2 text-xs font-medium text-[#E6EDF3] transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FileText size={14} />
            Load sample data
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={disabled || !value}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#8B949E] transition hover:bg-canvas hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={14} />
            Clear input
          </button>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-border pt-3">
          <RotateCcw size={13} className="shrink-0 text-privacy" />

          <p className="text-[11px] leading-5 text-[#8B949E]">
            Your data stays in your browser. No files or table content are uploaded to an external
            server.
          </p>
        </div>
      </div>
    </section>
  );
}
