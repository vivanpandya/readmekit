
"use client";

import { useState } from "react";
import Dropzone from "@/components/upload/dropzone";
import FileList from "@/components/upload/file-list";

interface UploadProps {
  files?: File[];
  defaultFiles?: File[];
  onFilesChange?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  disabled?: boolean;
  label?: string;
  description?: string;
  showFileList?: boolean;
  className?: string;
}

export default function Upload({
  files: controlledFiles,
  defaultFiles = [],
  onFilesChange,
  accept = ".md,.markdown,.docx,.txt,.zip",
  multiple = true,
  maxFiles = 5,
  maxSize = 10,
  disabled = false,
  label = "Drop your files here",
  description = "or click to browse files from your device",
  showFileList = true,
  className = "",
}: UploadProps) {
  const [internalFiles, setInternalFiles] = useState<File[]>(defaultFiles);

  const isControlled = controlledFiles !== undefined;
  const files = isControlled ? controlledFiles : internalFiles;

  const updateFiles = (nextFiles: File[]) => {
    if (!isControlled) {
      setInternalFiles(nextFiles);
    }

    onFilesChange?.(nextFiles);
  };

  const handleFilesSelected = (selectedFiles: File[]) => {
    const nextFiles = multiple
      ? [...files, ...selectedFiles].slice(0, maxFiles)
      : selectedFiles.slice(0, 1);

    updateFiles(nextFiles);
  };

  const handleRemove = (index: number) => {
    updateFiles(files.filter((_, i) => i !== index));
  };

  const remainingFiles = multiple
    ? Math.max(1, maxFiles - files.length)
    : 1;

  const isLimitReached = multiple && files.length >= maxFiles;

  return (
    <div className={`w-full space-y-5 ${className}`}>
      <Dropzone
        onFilesSelected={handleFilesSelected}
        accept={accept}
        multiple={multiple}
        maxFiles={remainingFiles}
        maxSize={maxSize}
        disabled={disabled || isLimitReached}
        label={
          isLimitReached
            ? "Maximum file limit reached"
            : label
        }
        description={
          isLimitReached
            ? `Remove a file to upload another.`
            : description
        }
      />

      {showFileList && (
        <FileList
          files={files}
          onRemove={handleRemove}
          emptyMessage="Your selected files will appear here."
        />
      )}
    </div>
  );
}
