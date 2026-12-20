
/**
 * DOCX Test Data
 *
 * Reusable fixtures for DOCX upload and conversion tests.
 */

export const DOCX_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const DOCX_FIXTURES = {
  basic: {
    name: "sample.docx",
    type: DOCX_MIME_TYPE,
    content: "Mock DOCX document content.",
  },

  resume: {
    name: "resume.docx",
    type: DOCX_MIME_TYPE,
    content: "Mock resume document content.",
  },

  report: {
    name: "report.docx",
    type: DOCX_MIME_TYPE,
    content: "Mock report document content.",
  },

  empty: {
    name: "empty.docx",
    type: DOCX_MIME_TYPE,
    content: "",
  },

  invalid: {
    name: "invalid.docx",
    type: "text/plain",
    content: "This is not a DOCX document.",
  },

  unsupported: {
    name: "document.pdf",
    type: "application/pdf",
    content: "Mock PDF content.",
  },
};

/**
 * Create a mock DOCX File.
 *
 * Note: These fixtures contain mock content, not a real
 * ZIP-based DOCX document. Use them for upload and
 * validation tests, not actual DOCX parsing.
 */
export function createMockDocxFile(
  overrides: Partial<{
    name: string;
    type: string;
    content: string;
  }> = {}
): File {
  const fixture = {
    ...DOCX_FIXTURES.basic,
    ...overrides,
  };

  return new File(
    [fixture.content],
    fixture.name,
    {
      type: fixture.type,
      lastModified: Date.now(),
    }
  );
}

/**
 * Create a mock resume DOCX file.
 */
export function createMockResumeDocx(): File {
  return createMockDocxFile(DOCX_FIXTURES.resume);
}

/**
 * Create a mock report DOCX file.
 */
export function createMockReportDocx(): File {
  return createMockDocxFile(DOCX_FIXTURES.report);
}

/**
 * Create an empty DOCX file.
 */
export function createEmptyDocxFile(): File {
  return createMockDocxFile(DOCX_FIXTURES.empty);
}

/**
 * Create an invalid DOCX file.
 */
export function createInvalidDocxFile(): File {
  return createMockDocxFile(DOCX_FIXTURES.invalid);
}

/**
 * Create an unsupported document file.
 */
export function createUnsupportedDocumentFile(): File {
  return createMockDocxFile(DOCX_FIXTURES.unsupported);
}

/**
 * Sample extracted document text.
 */
export const MOCK_DOCX_EXTRACTED_TEXT = `
# Rahul Sharma

## Professional Summary

Computer Science student interested in software development.

## Skills

- JavaScript
- TypeScript
- React
- Next.js
- Python

## Projects

### ReadmeKit

A client-side Markdown and README utility application.
`;

/**
 * Sample DOCX conversion result.
 */
export const MOCK_DOCX_CONVERSION_RESULT = {
  value: MOCK_DOCX_EXTRACTED_TEXT,
  messages: [],
};

/**
 * Sample DOCX metadata.
 */
export const MOCK_DOCX_METADATA = {
  name: "sample.docx",
  type: DOCX_MIME_TYPE,
  size: 1024,
  extension: ".docx",
};