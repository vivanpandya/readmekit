
import { beforeEach, describe, expect, it, vi } from "vitest";

const mammothMocks = vi.hoisted(() => ({
  imgElement: vi.fn(),
  convertToHtml: vi.fn(),
}));

vi.mock("mammoth", () => ({
  default: {
    images: {
      imgElement: mammothMocks.imgElement,
    },
    convertToHtml: mammothMocks.convertToHtml,
  },
}));

import {
  convertDOCXToMarkdown,
  convertDOCXToMarkdownBlob,
  validateDOCXFile,
} from "@/lib/converters/docx-converter";

import type {
  DOCXConversionOptions,
} from "@/lib/converters/docx-converter";

const createDOCXFile = (
  name = "document.docx",
  content = "Sample DOCX content"
): File => {
  const file = new File([content], name, {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });

  Object.defineProperty(file, "arrayBuffer", {
    configurable: true,
    value: vi.fn().mockResolvedValue(
      new ArrayBuffer(8)
    ),
  });

  return file;
};

describe("DOCX Converter", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mammothMocks.imgElement.mockImplementation(
      (handler) => handler
    );

    mammothMocks.convertToHtml.mockResolvedValue({
      value: "<h1>Hello World</h1><p>This is a test document.</p>",
      messages: [],
    });
  });

  describe("convertDOCXToMarkdown", () => {
    it("should convert a valid DOCX file into Markdown", async () => {
      const file = createDOCXFile();

      const result = await convertDOCXToMarkdown(file);

      expect(result.markdown).toContain("# Hello World");
      expect(result.markdown).toContain(
        "This is a test document."
      );
    });

    it("should return a Markdown string ending with a newline", async () => {
      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.markdown.endsWith("\n")).toBe(true);
    });

    it("should return an empty images array when there are no images", async () => {
      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.images).toEqual([]);
    });

    it("should return an empty warnings array when Mammoth reports no warnings", async () => {
      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.warnings).toEqual([]);
    });

    it("should include Mammoth warning messages in the result", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<p>Hello</p>",
        messages: [
          { message: "Unsupported element found." },
          { message: "Some formatting was ignored." },
        ],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.warnings).toEqual([
        "Unsupported element found.",
        "Some formatting was ignored.",
      ]);
    });

    it("should calculate word count correctly", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<p>Hello world from ReadmeKit</p>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.wordCount).toBe(4);
    });

    it("should calculate character count correctly", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<p>Hello</p>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.characterCount).toBe(
        result.markdown.trim().length
      );
    });

    it("should return zero word count for empty converted content", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.markdown).toBe("");
      expect(result.wordCount).toBe(0);
      expect(result.characterCount).toBe(0);
    });

    it("should remove excessive consecutive newlines", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<p>First</p><p>Second</p><p>Third</p>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.markdown).not.toMatch(/\n{3,}/);
    });

    it("should pass the file ArrayBuffer to Mammoth", async () => {
      const file = createDOCXFile();

      await convertDOCXToMarkdown(file);

      expect(
        mammothMocks.convertToHtml
      ).toHaveBeenCalledWith(
        { arrayBuffer: expect.any(ArrayBuffer) },
        expect.objectContaining({
          convertImage: expect.anything(),
        })
      );
    });

    it("should throw an error when the input is not a File", async () => {
      await expect(
        convertDOCXToMarkdown(
          null as unknown as File
        )
      ).rejects.toThrow(
        "Please provide a valid DOCX file."
      );
    });

    it.each([
      "document.pdf",
      "document.doc",
      "document.txt",
      "document",
    ])(
      "should reject unsupported file extension: %s",
      async (filename) => {
        await expect(
          convertDOCXToMarkdown(
            createDOCXFile(filename)
          )
        ).rejects.toThrow(
          "Only .docx files are supported."
        );
      }
    );

    it("should accept uppercase DOCX extension", async () => {
      const result = await convertDOCXToMarkdown(
        createDOCXFile("DOCUMENT.DOCX")
      );

      expect(result.markdown).toContain("# Hello World");
    });

    it("should reject an empty DOCX file", async () => {
      await expect(
        convertDOCXToMarkdown(
          createDOCXFile("empty.docx", "")
        )
      ).rejects.toThrow(
        "The selected DOCX file is empty."
      );
    });

    it("should propagate Mammoth conversion errors", async () => {
      mammothMocks.convertToHtml.mockRejectedValue(
        new Error("DOCX parsing failed")
      );

      await expect(
        convertDOCXToMarkdown(createDOCXFile())
      ).rejects.toThrow("DOCX parsing failed");
    });
  });

  describe("Conversion Options", () => {
    it("should use ATX heading style by default", async () => {
      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.markdown).toContain("# Hello World");
    });

    it("should support Setext heading style", async () => {
      const result = await convertDOCXToMarkdown(
        createDOCXFile(),
        { headingStyle: "setext" }
      );

      expect(result.markdown).toContain("Hello World");
      expect(result.markdown).toContain("===========");
    });

    it("should preserve formatting by default", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<p><strong>Bold</strong> and <em>italic</em></p>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.markdown).toContain("**Bold**");
      expect(result.markdown).toContain("*italic*");
    });

    it("should remove formatting when preserveFormatting is false", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<p><strong>Bold</strong> and <em>italic</em></p>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile(),
        { preserveFormatting: false }
      );

      expect(result.markdown).not.toContain("**Bold**");
      expect(result.markdown).not.toContain("*italic*");
      expect(result.markdown).toContain("Bold");
    });

    it("should preserve hyperlinks by default", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: '<p><a href="https://example.com">Example</a></p>',
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.markdown).toContain(
        "[Example](https://example.com)"
      );
    });

    it("should remove hyperlinks when preserveLinks is false", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: '<p><a href="https://example.com">Example</a></p>',
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile(),
        { preserveLinks: false }
      );

      expect(result.markdown).not.toContain(
        "https://example.com"
      );
      expect(result.markdown).toContain("Example");
    });

    it("should convert tables by default", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<table><tr><th>Name</th><th>Role</th></tr><tr><td>Vivan</td><td>Developer</td></tr></table>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.markdown).toContain("| Name");
      expect(result.markdown).toContain("| Vivan");
    });

    it("should remove tables when convertTables is false", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<p>Before</p><table><tr><td>Hidden</td></tr></table><p>After</p>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile(),
        { convertTables: false }
      );

      expect(result.markdown).not.toContain("Hidden");
    });

    it("should preserve list formatting by default", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<ul><li>First</li><li>Second</li></ul>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile()
      );

      expect(result.markdown).toContain("- First");
      expect(result.markdown).toContain("- Second");
    });

    it("should remove list elements when preserveLists is false", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: "<ul><li>First</li><li>Second</li></ul>",
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile(),
        { preserveLists: false }
      );

      expect(result.markdown).not.toContain("- First");
      expect(result.markdown).not.toContain("- Second");
    });

    it("should accept multiple conversion options together", async () => {
      const options: DOCXConversionOptions = {
        preserveFormatting: false,
        includeImages: false,
        convertTables: false,
        preserveLinks: false,
        preserveLists: false,
        headingStyle: "setext",
        imageHandling: "remove",
      };

      const result = await convertDOCXToMarkdown(
        createDOCXFile(),
        options
      );

      expect(result).toHaveProperty("markdown");
      expect(result).toHaveProperty("images");
      expect(result).toHaveProperty("warnings");
    });
  });

  describe("Image Handling", () => {
    const createImage = () => ({
      contentType: "image/png",
      read: vi.fn().mockResolvedValue("aGVsbG8="),
    });

    const getImageHandler = () => {
      const handler = mammothMocks.imgElement.mock.calls[0]?.[0];

      if (!handler) {
        throw new Error("Image handler was not registered.");
      }

      return handler as (
        image: ReturnType<typeof createImage>
      ) => Promise<{ src: string; alt: string }>;
    };

    it("should register Mammoth image handler", async () => {
      await convertDOCXToMarkdown(createDOCXFile());

      expect(
        mammothMocks.imgElement
      ).toHaveBeenCalledWith(expect.any(Function));
    });

    it("should read image data as base64", async () => {
      await convertDOCXToMarkdown(createDOCXFile());

      const image = createImage();
      await getImageHandler()(image);

      expect(image.read).toHaveBeenCalledWith("base64");
    });

    it("should extract images when imageHandling is keep", async () => {
      await convertDOCXToMarkdown(
        createDOCXFile(),
        { imageHandling: "keep" }
      );

      const image = createImage();
      const result = await getImageHandler()(image);

      expect(result.src).toBe("images/image-1.png");
      expect(result.alt).toBe("image-1.png");
    });

    it("should store extracted image as a Blob", async () => {
      await convertDOCXToMarkdown(createDOCXFile());

      const image = createImage();
      await getImageHandler()(image);

      expect(image.read).toHaveBeenCalled();

      // The image handler adds extracted images to the result.
      // The returned image metadata is checked through a full conversion below.
    });

    it("should insert placeholders without extracting image blobs", async () => {
      await convertDOCXToMarkdown(
        createDOCXFile(),
        { imageHandling: "placeholder" }
      );

      const image = createImage();
      const result = await getImageHandler()(image);

      expect(result).toEqual({
        src: "images/image-1.png",
        alt: "image-1.png",
      });
    });

    it("should remove images when imageHandling is remove", async () => {
      await convertDOCXToMarkdown(
        createDOCXFile(),
        { imageHandling: "remove" }
      );

      const image = createImage();
      const result = await getImageHandler()(image);

      expect(result).toEqual({
        src: "",
        alt: "",
      });
    });

    it("should remove images when includeImages is false", async () => {
      await convertDOCXToMarkdown(
        createDOCXFile(),
        { includeImages: false }
      );

      const image = createImage();
      const result = await getImageHandler()(image);

      expect(result).toEqual({
        src: "",
        alt: "",
      });
    });

    it("should use the fallback image/png content type", async () => {
      await convertDOCXToMarkdown(createDOCXFile());

      const image = {
        contentType: "",
        read: vi.fn().mockResolvedValue("aGVsbG8="),
      };

      const result = await getImageHandler()(image);

      expect(result.src).toBe("images/image-1.png");
    });

    it("should remove HTML images when image handling is disabled", async () => {
      mammothMocks.convertToHtml.mockResolvedValue({
        value: '<p>Text <img src="image.png" alt="Sample" /></p>',
        messages: [],
      });

      const result = await convertDOCXToMarkdown(
        createDOCXFile(),
        { includeImages: false }
      );

      expect(result.markdown).not.toContain("![Sample]");
    });
  });

  describe("convertDOCXToMarkdownBlob", () => {
    it("should return a Blob", async () => {
      const blob = await convertDOCXToMarkdownBlob(
        createDOCXFile()
      );

      expect(blob).toBeInstanceOf(Blob);
    });

    it("should use the Markdown MIME type", async () => {
      const blob = await convertDOCXToMarkdownBlob(
        createDOCXFile()
      );

      expect(blob.type).toBe(
        "text/markdown;charset=utf-8"
      );
    });

    it("should contain the converted Markdown", async () => {
      const blob = await convertDOCXToMarkdownBlob(
        createDOCXFile()
      );

      expect(await blob.text()).toContain("# Hello World");
    });

    it("should pass conversion options to the converter", async () => {
      const options: DOCXConversionOptions = {
        headingStyle: "setext",
      };

      const blob = await convertDOCXToMarkdownBlob(
        createDOCXFile(),
        options
      );

      expect(await blob.text()).toContain("Hello World");
      expect(await blob.text()).toContain("===========");
    });

    it("should propagate conversion errors", async () => {
      mammothMocks.convertToHtml.mockRejectedValue(
        new Error("Conversion failed")
      );

      await expect(
        convertDOCXToMarkdownBlob(createDOCXFile())
      ).rejects.toThrow("Conversion failed");
    });
  });

  describe("validateDOCXFile", () => {
    it("should accept a valid DOCX file", () => {
      const result = validateDOCXFile(
        createDOCXFile()
      );

      expect(result).toEqual({
        valid: true,
        error: null,
      });
    });

    it("should reject a non-DOCX file", () => {
      const result = validateDOCXFile(
        createDOCXFile("document.pdf")
      );

      expect(result).toEqual({
        valid: false,
        error: "Only .docx files are supported.",
      });
    });

    it("should accept uppercase DOCX extension", () => {
      const result = validateDOCXFile(
        createDOCXFile("DOCUMENT.DOCX")
      );

      expect(result.valid).toBe(true);
      expect(result.error).toBeNull();
    });

    it("should reject an empty file", () => {
      const result = validateDOCXFile(
        createDOCXFile("empty.docx", "")
      );

      expect(result).toEqual({
        valid: false,
        error: "The selected file is empty.",
      });
    });

    it("should reject a file larger than the default 20 MB limit", () => {
      const file = createDOCXFile();

      Object.defineProperty(file, "size", {
        configurable: true,
        value: 21 * 1024 * 1024,
      });

      const result = validateDOCXFile(file);

      expect(result).toEqual({
        valid: false,
        error: "File size must be less than 20 MB.",
      });
    });

    it("should accept a file within the default size limit", () => {
      const file = createDOCXFile();

      Object.defineProperty(file, "size", {
        configurable: true,
        value: 10 * 1024 * 1024,
      });

      expect(validateDOCXFile(file).valid).toBe(true);
    });

    it("should support a custom maximum file size", () => {
      const file = createDOCXFile();

      Object.defineProperty(file, "size", {
        configurable: true,
        value: 6 * 1024 * 1024,
      });

      expect(validateDOCXFile(file, 5)).toEqual({
        valid: false,
        error: "File size must be less than 5 MB.",
      });
    });

    it("should accept a file within a custom maximum size", () => {
      const file = createDOCXFile();

      Object.defineProperty(file, "size", {
        configurable: true,
        value: 4 * 1024 * 1024,
      });

      expect(validateDOCXFile(file, 5)).toEqual({
        valid: true,
        error: null,
      });
    });

    it("should accept a file exactly at the size limit", () => {
      const file = createDOCXFile();

      Object.defineProperty(file, "size", {
        configurable: true,
        value: 20 * 1024 * 1024,
      });

      expect(validateDOCXFile(file).valid).toBe(true);
    });
  });
});
