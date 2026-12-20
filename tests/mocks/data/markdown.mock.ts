
/**
 * Markdown Test Fixtures
 *
 * Reusable Markdown content for unit, integration and E2E tests.
 */

// ======================================================
// BASIC MARKDOWN
// ======================================================

export const MOCK_MARKDOWN = `# Hello ReadmeKit

This is a sample Markdown document.

## Features

- Markdown editing
- README generation
- Document conversion

**Bold text** and *italic text*.

[Visit GitHub](https://github.com)
`;

export const MOCK_EMPTY_MARKDOWN = "";

export const MOCK_WHITESPACE_MARKDOWN = "   \n\n   ";

export const MOCK_SINGLE_LINE_MARKDOWN =
  "# ReadmeKit";

export const MOCK_MULTILINE_MARKDOWN = `# Introduction

This is the first paragraph.

This is the second paragraph.

## Conclusion

Thank you for reading.
`;

// ======================================================
// README CONTENT
// ======================================================

export const MOCK_README = `# ReadmeKit

A privacy-first, client-side README toolkit.

## Overview

ReadmeKit helps developers create, format and manage README files directly in their browser.

## Features

- DOCX to Markdown conversion
- README Builder
- Markdown formatter
- Markdown splitting
- Table generator
- Mermaid editor

## Tech Stack

- Next.js
- TypeScript
- React
- Tailwind CSS

## Installation

\`\`\`bash
npm install
npm run dev
\`\`\`

## License

MIT
`;

export const MOCK_README_WITHOUT_TITLE = `This README does not have a heading.

It contains regular paragraphs and lists.

- First item
- Second item
`;

export const MOCK_README_WITH_ALL_HEADING_LEVELS = `# Heading 1

## Heading 2

### Heading 3

#### Heading 4

##### Heading 5

###### Heading 6
`;

// ======================================================
// MARKDOWN FORMATTING
// ======================================================

export const MOCK_UNFORMATTED_MARKDOWN = `#Heading without space

##  Another heading

- First item
* Second item
+ Third item

Some text with trailing spaces.   

Another paragraph.
`;

export const MOCK_MARKDOWN_WITH_TRAILING_SPACES =
  "First line   \nSecond line  \nThird line ";

export const MOCK_MARKDOWN_WITH_MULTIPLE_BLANK_LINES = `# Title



First paragraph.



Second paragraph.
`;

export const MOCK_MARKDOWN_WITH_WINDOWS_LINE_ENDINGS =
  "# Title\r\n\r\nFirst paragraph.\r\nSecond paragraph.\r\n";

// ======================================================
// LISTS
// ======================================================

export const MOCK_UNORDERED_LIST = `- Apple
- Banana
- Orange
`;

export const MOCK_ORDERED_LIST = `1. First step
2. Second step
3. Third step
`;

export const MOCK_NESTED_LIST = `- Frontend
  - React
  - Next.js
- Backend
  - Node.js
  - Express
`;

export const MOCK_TASK_LIST = `- [x] Create project
- [x] Configure TypeScript
- [ ] Write tests
- [ ] Deploy application
`;

// ======================================================
// TABLES
// ======================================================

export const MOCK_MARKDOWN_TABLE = `| Name | Role | Location |
| --- | --- | --- |
| Vivan | Developer | Gandhinagar |
| Alex | Designer | London |
| Sam | Engineer | Toronto |
`;

export const MOCK_MARKDOWN_TABLE_WITH_ALIGNMENT = `| Left | Center | Right |
| :--- | :---: | ---: |
| A | B | C |
| D | E | F |
`;

export const MOCK_MARKDOWN_TABLE_WITH_ESCAPED_PIPES = `| Name | Description |
| --- | --- |
| ReadmeKit | Markdown \\| README toolkit |
`;

export const MOCK_MARKDOWN_TABLE_WITH_EMPTY_CELLS = `| Name | Role | Location |
| --- | --- | --- |
| Vivan | Developer | |
| Alex | | London |
`;

// ======================================================
// CODE BLOCKS
// ======================================================

export const MOCK_MARKDOWN_CODE_BLOCK = `# Code Example

\`\`\`typescript
const greeting: string = "Hello ReadmeKit";

console.log(greeting);
\`\`\`
`;

export const MOCK_MARKDOWN_MULTIPLE_CODE_BLOCKS = `# Examples

\`\`\`javascript
const name = "Vivan";
\`\`\`

Some explanation.

\`\`\`python
print("Hello World")
\`\`\`
`;

export const MOCK_MARKDOWN_INLINE_CODE =
  "Use the `npm run dev` command to start the application.";

// ======================================================
// LINKS AND IMAGES
// ======================================================

export const MOCK_MARKDOWN_WITH_LINKS = `# Links

[GitHub](https://github.com)

[Next.js](https://nextjs.org)

[Documentation](https://example.com/docs)
`;

export const MOCK_MARKDOWN_WITH_IMAGES = `# Images

![Logo](https://example.com/logo.png)

![Screenshot](https://example.com/screenshot.png)
`;

// ======================================================
// BLOCKQUOTES AND HORIZONTAL RULES
// ======================================================

export const MOCK_MARKDOWN_BLOCKQUOTE = `> This is a blockquote.
>
> It contains multiple lines.
`;

export const MOCK_MARKDOWN_HORIZONTAL_RULE = `# Section One

---

# Section Two
`;

// ======================================================
// MERMAID
// ======================================================

export const MOCK_MERMAID_FLOWCHART = `flowchart TD
    A[Start] --> B[Process]
    B --> C{Decision}
    C -->|Yes| D[Success]
    C -->|No| E[Retry]
`;

export const MOCK_MERMAID_SEQUENCE = `sequenceDiagram
    participant User
    participant App
    User->>App: Upload Markdown
    App-->>User: Conversion Result
`;

export const MOCK_MERMAID_INVALID = `flowchart TD
    A --> 
    ??? invalid syntax
`;

// ======================================================
// EDGE CASES
// ======================================================

export const MOCK_MARKDOWN_WITH_SPECIAL_CHARACTERS = `# Special Characters

- Ampersand: &
- Less than: <
- Greater than: >
- Quotes: "Hello"
- Apostrophe: 'World'
- Backslash: \\
`;

export const MOCK_MARKDOWN_WITH_UNICODE = `# Unicode Support

- Hello 👋
- Café
- नमस्ते
- こんにちは
- 中文
`;

export const MOCK_MARKDOWN_WITH_HTML = `# HTML Content

<div class="container">
  <p>Hello ReadmeKit</p>
</div>
`;

export const MOCK_MARKDOWN_WITH_FRONTMATTER = `---
title: ReadmeKit
description: Markdown toolkit
version: 1.0.0
---

# ReadmeKit

Privacy-first Markdown tools.
`;

// ======================================================
// LARGE CONTENT
// ======================================================

export const MOCK_LARGE_MARKDOWN = Array.from(
  { length: 100 },
  (_, index) =>
    `## Section ${index + 1}\n\nThis is sample content for section ${index + 1}.\n\n- First item\n- Second item`
).join("\n\n");

// ======================================================
// FIXTURE COLLECTIONS
// ======================================================

export const MOCK_MARKDOWN_FIXTURES = {
  basic: MOCK_MARKDOWN,
  empty: MOCK_EMPTY_MARKDOWN,
  whitespace: MOCK_WHITESPACE_MARKDOWN,
  readme: MOCK_README,
  unformatted: MOCK_UNFORMATTED_MARKDOWN,
  table: MOCK_MARKDOWN_TABLE,
  codeBlock: MOCK_MARKDOWN_CODE_BLOCK,
  mermaid: MOCK_MERMAID_FLOWCHART,
  unicode: MOCK_MARKDOWN_WITH_UNICODE,
  large: MOCK_LARGE_MARKDOWN,
};
