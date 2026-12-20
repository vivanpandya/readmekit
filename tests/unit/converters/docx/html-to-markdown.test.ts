
import { describe, it, expect, vi, afterEach } from "vitest";

import {
  cleanHTML,
  convertHTMLToMarkdown,
  convertHTMLToMarkdownBlob,
  extractHTMLText,
  validateHTML,
} from "@/lib/converters/html-converter";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HTML Converter", () => {
  // --------------------------------------------------
  // cleanHTML()
  // --------------------------------------------------

  describe("cleanHTML()", () => {
    it("should remove scripts by default", () => {
      const html = `
        <h1>Hello</h1>
        <script>alert("test")</script>
        <p>Content</p>
      `;

      const result = cleanHTML(html);

      expect(result).toContain("Hello");
      expect(result).toContain("Content");
      expect(result).not.toContain("<script");
      expect(result).not.toContain("alert");
    });

    it("should remove iframe, object and embed elements", () => {
      const html = `
        <iframe src="example.com"></iframe>
        <object data="example"></object>
        <embed src="example">
        <p>Safe content</p>
      `;

      const result = cleanHTML(html);

      expect(result).not.toContain("<iframe");
      expect(result).not.toContain("<object");
      expect(result).not.toContain("<embed");
      expect(result).toContain("Safe content");
    });

    it("should preserve scripts when removeScripts is false", () => {
      const result = cleanHTML(
        "<script>console.log('test')</script>",
        { removeScripts: false }
      );

      expect(result).toContain("<script>");
    });

    it("should remove style elements by default", () => {
      const html = `
        <style>.title { color: red; }</style>
        <p>Content</p>
      `;

      const result = cleanHTML(html);

      expect(result).not.toContain("<style");
      expect(result).toContain("Content");
    });

    it("should remove inline styles by default", () => {
      const result = cleanHTML(
        '<p style="color: red;">Hello</p>'
      );

      expect(result).not.toContain("style=");
      expect(result).toContain("Hello");
    });

    it("should preserve styles when removeStyles is false", () => {
      const result = cleanHTML(
        '<p style="color: red;">Hello</p>',
        { removeStyles: false }
      );

      expect(result).toContain("style=");
    });

    it("should remove HTML comments by default", () => {
      const result = cleanHTML(
        "<p>Hello</p><!-- secret comment -->"
      );

      expect(result).not.toContain("secret comment");
      expect(result).toContain("Hello");
    });

    it("should preserve comments when removeComments is false", () => {
      const result = cleanHTML(
        "<p>Hello</p><!-- test comment -->",
        { removeComments: false }
      );

      expect(result).toContain("test comment");
    });

    it("should remove links but preserve their text when preserveLinks is false", () => {
      const result = cleanHTML(
        '<a href="https://example.com">Example</a>',
        { preserveLinks: false }
      );

      expect(result).toContain("Example");
      expect(result).not.toContain("<a ");
      expect(result).not.toContain("href=");
    });

    it("should remove images when preserveImages is false", () => {
      const result = cleanHTML(
        '<img src="image.png" alt="Preview">',
        { preserveImages: false }
      );

      expect(result).not.toContain("<img");
    });

    it("should replace tables with their text when preserveTables is false", () => {
      const result = cleanHTML(
        "<table><tr><td>Name</td><td>Vivan</td></tr></table>",
        { preserveTables: false }
      );

      expect(result).toContain("Name");
      expect(result).toContain("Vivan");
      expect(result).not.toContain("<table");
    });

    it("should remove formatting elements when preserveFormatting is false", () => {
      const result = cleanHTML(
        "<strong>Bold</strong><em>Italic</em>",
        { preserveFormatting: false }
      );

      expect(result).toContain("Bold");
      expect(result).toContain("Italic");
      expect(result).not.toContain("<strong");
      expect(result).not.toContain("<em");
    });

    it("should remove event handler attributes", () => {
      const result = cleanHTML(
        '<button onclick="alert(1)" onmouseover="test()">Click</button>'
      );

      expect(result).not.toContain("onclick");
      expect(result).not.toContain("onmouseover");
      expect(result).toContain("Click");
    });

    it.each([
      ["href", "javascript:alert(1)"],
      ["src", "javascript:alert(1)"],
      ["href", "vbscript:alert(1)"],
      ["src", "data:text/html,test"],
      ["formaction", "javascript:alert(1)"],
      ["xlink:href", "javascript:alert(1)"],
    ])("should sanitize dangerous %s attributes", (attribute, value) => {
      const result = cleanHTML(
        `<a ${attribute}="${value}">Test</a>`
      );

      expect(result.toLowerCase()).not.toContain(value.toLowerCase());
    });

    it("should preserve safe URLs", () => {
      const result = cleanHTML(
        '<a href="https://example.com">Example</a>'
      );

      expect(result).toContain("https://example.com");
    });

    it("should return cleaned body HTML", () => {
      const result = cleanHTML(
        "<html><head><title>Test</title></head><body><p>Hello</p></body></html>"
      );

      expect(result).toContain("<p>Hello</p>");
      expect(result).not.toContain("<html");
    });
  });

  // --------------------------------------------------
  // convertHTMLToMarkdown()
  // --------------------------------------------------

  describe("convertHTMLToMarkdown()", () => {
    it("should return an empty result for empty HTML", () => {
      const result = convertHTMLToMarkdown("");

      expect(result).toEqual({
        markdown: "",
        wordCount: 0,
        characterCount: 0,
        headings: 0,
        links: 0,
        images: 0,
      });
    });

    it("should return an empty result for whitespace HTML", () => {
      const result = convertHTMLToMarkdown("   \n\t  ");

      expect(result.markdown).toBe("");
      expect(result.wordCount).toBe(0);
      expect(result.characterCount).toBe(0);
    });

    it("should convert HTML headings into Markdown", () => {
      const result = convertHTMLToMarkdown(
        "<h1>Project Title</h1><h2>Overview</h2>"
      );

      expect(result.markdown).toContain("# Project Title");
      expect(result.markdown).toContain("## Overview");
      expect(result.headings).toBe(2);
    });

    it("should support Setext heading style", () => {
      const result = convertHTMLToMarkdown(
        "<h1>Project Title</h1>",
        { headingStyle: "setext" }
      );

      expect(result.markdown).toContain("Project Title");
      expect(result.markdown).toContain("===");
    });

    it("should convert paragraphs into Markdown", () => {
      const result = convertHTMLToMarkdown(
        "<p>Hello World</p>"
      );

      expect(result.markdown).toContain("Hello World");
    });

    it("should convert bold and italic formatting", () => {
      const result = convertHTMLToMarkdown(
        "<p><strong>Bold</strong> and <em>Italic</em></p>"
      );

      expect(result.markdown).toContain("**Bold**");
      expect(result.markdown).toContain("*Italic*");
    });

    it("should support disabling formatting preservation", () => {
      const result = convertHTMLToMarkdown(
        "<p><strong>Bold</strong></p>",
        { preserveFormatting: false }
      );

      expect(result.markdown).toContain("Bold");
      expect(result.markdown).not.toContain("**Bold**");
    });

    it("should convert hyperlinks into Markdown links", () => {
      const result = convertHTMLToMarkdown(
        '<a href="https://example.com">Example</a>'
      );

      expect(result.markdown).toContain("[Example](https://example.com)");
      expect(result.links).toBe(1);
    });

    it("should remove hyperlinks when preserveLinks is false", () => {
      const result = convertHTMLToMarkdown(
        '<a href="https://example.com">Example</a>',
        { preserveLinks: false }
      );

      expect(result.markdown).toContain("Example");
      expect(result.markdown).not.toContain("https://example.com");
      expect(result.links).toBe(0);
    });

    it("should convert unordered lists", () => {
      const result = convertHTMLToMarkdown(
        "<ul><li>First</li><li>Second</li></ul>"
      );

      expect(result.markdown).toContain("First");
      expect(result.markdown).toContain("Second");
    });

    it("should support different bullet list markers", () => {
      const result = convertHTMLToMarkdown(
        "<ul><li>First</li><li>Second</li></ul>",
        { bulletListMarker: "*" }
      );

      expect(result.markdown).toContain("* First");
      expect(result.markdown).toContain("* Second");
    });

    it("should convert ordered lists", () => {
      const result = convertHTMLToMarkdown(
        "<ol><li>First</li><li>Second</li></ol>"
      );

      expect(result.markdown).toContain("1. First");
      expect(result.markdown).toContain("2. Second");
    });

    it("should convert images into Markdown", () => {
      const result = convertHTMLToMarkdown(
        '<img src="https://example.com/image.png" alt="Preview">'
      );

      expect(result.markdown).toContain("Preview");
      expect(result.images).toBe(1);
    });

    it("should remove images when preserveImages is false", () => {
      const result = convertHTMLToMarkdown(
        '<img src="https://example.com/image.png" alt="Preview">',
        { preserveImages: false }
      );

      expect(result.markdown).not.toContain("Preview");
      expect(result.images).toBe(0);
    });

    it("should convert HTML tables into Markdown tables", () => {
      const result = convertHTMLToMarkdown(`
        <table>
          <thead>
            <tr><th>Name</th><th>Role</th></tr>
          </thead>
          <tbody>
            <tr><td>Vivan</td><td>Developer</td></tr>
          </tbody>
        </table>
      `);

      expect(result.markdown).toContain("Name");
      expect(result.markdown).toContain("Role");
      expect(result.markdown).toContain("Vivan");
      expect(result.markdown).toContain("Developer");
    });

    it("should remove tables when preserveTables is false", () => {
      const result = convertHTMLToMarkdown(
        "<table><tr><td>Table Content</td></tr></table>",
        { preserveTables: false }
      );

      expect(result.markdown).toContain("Table Content");
      expect(result.markdown).not.toContain("|");
    });

    it("should remove script content", () => {
      const result = convertHTMLToMarkdown(
        "<p>Safe content</p><script>alert('unsafe')</script>"
      );

      expect(result.markdown).toContain("Safe content");
      expect(result.markdown).not.toContain("unsafe");
    });

    it("should remove excessive newlines", () => {
      const result = convertHTMLToMarkdown(
        "<p>First</p><p>Second</p><p>Third</p>"
      );

      expect(result.markdown).not.toMatch(/\n{3,}/);
    });

    it("should append a newline to non-empty Markdown output", () => {
      const result = convertHTMLToMarkdown("<p>Hello</p>");

      expect(result.markdown.endsWith("\n")).toBe(true);
    });

    it("should calculate word count correctly", () => {
      const result = convertHTMLToMarkdown(
        "<p>Hello world from ReadmeKit</p>"
      );

      expect(result.wordCount).toBe(4);
    });

    it("should calculate character count without the trailing newline", () => {
      const result = convertHTMLToMarkdown(
        "<p>Hello World</p>"
      );

      expect(result.characterCount).toBe(
        result.markdown.trim().length
      );
    });

    it("should return zero headings, links and images when none exist", () => {
      const result = convertHTMLToMarkdown(
        "<p>Simple paragraph</p>"
      );

      expect(result.headings).toBe(0);
      expect(result.links).toBe(0);
      expect(result.images).toBe(0);
    });

    it("should count headings, links and images", () => {
      const result = convertHTMLToMarkdown(`
        <h1>Title</h1>
        <h2>Overview</h2>
        <a href="https://example.com">Link One</a>
        <a href="https://example.org">Link Two</a>
        <img src="image1.png" alt="One">
        <img src="image2.png" alt="Two">
      `);

      expect(result.headings).toBe(2);
      expect(result.links).toBe(2);
      expect(result.images).toBe(2);
    });
  });

  // --------------------------------------------------
  // convertHTMLToMarkdownBlob()
  // --------------------------------------------------

  describe("convertHTMLToMarkdownBlob()", () => {
    it("should return a Markdown Blob", () => {
      const blob = convertHTMLToMarkdownBlob(
        "<p>Hello World</p>"
      );

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe("text/markdown;charset=utf-8");
    });

    it("should contain converted Markdown content", async () => {
      const blob = convertHTMLToMarkdownBlob(
        "<h1>Project</h1><p>Description</p>"
      );

      const content = await blob.text();

      expect(content).toContain("# Project");
      expect(content).toContain("Description");
    });

    it("should return an empty Markdown Blob for empty HTML", async () => {
      const blob = convertHTMLToMarkdownBlob("");

      expect(await blob.text()).toBe("");
    });

    it("should respect conversion options", async () => {
      const blob = convertHTMLToMarkdownBlob(
        "<h1>Project</h1>",
        { headingStyle: "setext" }
      );

      const content = await blob.text();

      expect(content).toContain("Project");
      expect(content).toContain("===");
    });
  });

  // --------------------------------------------------
  // extractHTMLText()
  // --------------------------------------------------

  describe("extractHTMLText()", () => {
    it("should extract plain text from HTML", () => {
      const result = extractHTMLText(
        "<h1>Project</h1><p>Description</p>"
      );

      expect(result).toContain("Project");
      expect(result).toContain("Description");
    });

    it("should remove script content", () => {
      const result = extractHTMLText(
        "<p>Safe text</p><script>alert('test')</script>"
      );

      expect(result).toContain("Safe text");
      expect(result).not.toContain("alert");
    });

    it("should remove style content", () => {
      const result = extractHTMLText(
        "<style>body { color: red; }</style><p>Hello</p>"
      );

      expect(result).toContain("Hello");
      expect(result).not.toContain("color: red");
    });

    it("should remove noscript content", () => {
      const result = extractHTMLText(
        "<p>Hello</p><noscript>Disabled JavaScript</noscript>"
      );

      expect(result).toContain("Hello");
      expect(result).not.toContain("Disabled JavaScript");
    });

    it("should return an empty string for HTML without text", () => {
      const result = extractHTMLText(
        "<div><img src='image.png'></div>"
      );

      expect(result).toBe("");
    });

    it("should trim extracted text", () => {
      const result = extractHTMLText(
        "<p>   Hello World   </p>"
      );

      expect(result).toBe("Hello World");
    });
  });

  // --------------------------------------------------
  // validateHTML()
  // --------------------------------------------------

  describe("validateHTML()", () => {
    it("should accept valid HTML content", () => {
      const result = validateHTML(
        "<h1>Hello</h1><p>World</p>"
      );

      expect(result).toEqual({
        valid: true,
        error: null,
      });
    });

    it("should reject empty HTML", () => {
      const result = validateHTML("");

      expect(result).toEqual({
        valid: false,
        error: "HTML content cannot be empty.",
      });
    });

    it("should reject whitespace-only HTML", () => {
      const result = validateHTML("   ");

      expect(result).toEqual({
        valid: false,
        error: "HTML content cannot be empty.",
      });
    });

    it("should reject non-string content", () => {
      const result = validateHTML(
        123 as unknown as string
      );

      expect(result).toEqual({
        valid: false,
        error: "HTML content must be a string.",
      });
    });

    it("should accept HTML fragments", () => {
      const result = validateHTML(
        "<p>HTML fragment</p>"
      );

      expect(result.valid).toBe(true);
      expect(result.error).toBeNull();
    });
  });

  // --------------------------------------------------
  // Browser environment checks
  // --------------------------------------------------

  describe("Browser environment checks", () => {
    it("cleanHTML should throw when DOMParser is unavailable", () => {
      vi.stubGlobal("DOMParser", undefined);

      expect(() => cleanHTML("<p>Hello</p>")).toThrow(
        "HTML conversion requires a browser environment."
      );
    });

    it("extractHTMLText should throw when DOMParser is unavailable", () => {
      vi.stubGlobal("DOMParser", undefined);

      expect(() => extractHTMLText("<p>Hello</p>")).toThrow(
        "HTML parsing requires a browser environment."
      );
    });

    it("validateHTML should return an error when DOMParser is unavailable", () => {
      vi.stubGlobal("DOMParser", undefined);

      expect(validateHTML("<p>Hello</p>")).toEqual({
        valid: false,
        error: "HTML validation requires a browser environment.",
      });
    });
  });
});
