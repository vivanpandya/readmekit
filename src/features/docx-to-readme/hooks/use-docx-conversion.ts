"use client";

import { useCallback, useState } from "react";
import { convertDOCXToMarkdown, validateDOCXFile } from "@/lib/converters/docx-converter";
import {
  DOCX_MAX_FILE_SIZE_MB,
  type ConversionSettings,
  type ConversionStatus,
  type DocxConversionResult,
  type UseDocxConversionReturn,
} from "../types";

export type {
  ConversionStatus,
  ConvertedImage,
  DocxConversionResult,
  UseDocxConversionReturn,
} from "../types";

export function useDocxConversion(): UseDocxConversionReturn {
  const [status, setStatus] = useState<ConversionStatus>("idle");
  const [result, setResult] = useState<DocxConversionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetConversion = useCallback(() => {
    setStatus("idle");
    setResult(null);
    setError(null);
  }, []);

  const convertDocx = useCallback(
    async (file: File, settings: ConversionSettings): Promise<DocxConversionResult | null> => {
      setStatus("converting");
      setResult(null);
      setError(null);

      try {
        const validation = validateDOCXFile(file, DOCX_MAX_FILE_SIZE_MB);

        if (!validation.valid) {
          throw new Error(validation.error ?? "Invalid DOCX file.");
        }

        const conversionResult = await convertDOCXToMarkdown(file, {
          preserveFormatting: settings.preserveFormatting,
          includeImages: settings.includeImages,
          convertTables: settings.convertTables,
          preserveLinks: settings.preserveLinks,
          preserveLists: settings.preserveLists,
          headingStyle: settings.headingStyle,
          imageHandling: settings.imageHandling,
        });

        if (!conversionResult.markdown.trim()) {
          throw new Error("No readable content was found in this Word document.");
        }

        setResult(conversionResult);
        setStatus("completed");

        return conversionResult;
      } catch (conversionError) {
        const message =
          conversionError instanceof Error
            ? conversionError.message
            : "An unexpected error occurred during conversion.";

        setError(message);
        setStatus("error");

        return null;
      }
    },
    []
  );

  return {
    status,
    result,
    error,
    convertDocx,
    resetConversion,
  };
}

export default useDocxConversion;
