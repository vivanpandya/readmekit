
import { describe, expect, it } from "vitest";

import {
  generateTOCSlug,
  extractTOCHeadings,
  filterTOCHeadings,
  generateTOC,
  generateTOCFromHeadings,
  insertTOC,
  hasTOCHeadings,
  type TOCHeading,
} from "@/lib/markdown/toc-generator";

describe("generateTOCSlug", () => {
  it("should convert heading text to lowercase", () => {
    expect(generateTOCSlug("Introduction")).toBe("introduction");
  });

  it("should replace spaces with hyphens", () => {
    expect(generateTOCSlug("Getting Started Guide")).toBe(
      "getting-started-guide"
    );
  });

  it("should remove special characters", () => {
    expect(generateTOCSlug("Hello, World!")).toBe("hello-world");
  });

  it("should preserve numbers", () => {
    expect(generateTOCSlug("Version 2 Setup")).toBe("version-2-setup");
  });

  it("should preserve underscores and hyphens", () => {
    expect(generateTOCSlug("my_project-name")).toBe("my_project-name");
  });

  it("should remove repeated hyphens", () => {
    expect(generateTOCSlug("Getting---Started")).toBe(
      "getting-started"
    );
  });

  it("should remove leading and trailing hyphens", () => {
    expect(generateTOCSlug("---Introduction---")).toBe(
      "introduction"
    );
  });

  it("should return an empty string for empty input", () => {
    expect(generateTOCSlug("")).toBe("");
  });

  it("should remove inline code formatting", () => {
    expect(generateTOCSlug("Install `Node.js`")).toBe(
      "install-nodejs"
    );
  });

  it("should remove bold formatting", () => {
    expect(generateTOCSlug("**Important** Guide")).toBe(
      "important-guide"
    );
  });

  it("should remove italic formatting", () => {
    expect(generateTOCSlug("*Getting Started*")).toBe(
      "getting-started"
    );
  });

  it("should remove strikethrough formatting", () => {
    expect(generateTOCSlug("~~Deprecated~~ Feature")).toBe(
      "deprecated-feature"
    );
  });

  it("should remove link syntax but preserve link text", () => {
    expect(
      generateTOCSlug("[Documentation](https://example.com)")
    ).toBe("documentation");
  });

  it("should remove HTML tags", () => {
    expect(generateTOCSlug("<strong>Introduction</strong>")).toBe(
      "introduction"
    );
  });

  it("should support Unicode characters", () => {
    expect(generateTOCSlug("Über Café")).toBe("über-café");
  });
});

describe("extractTOCHeadings", () => {
  it("should extract ATX headings", () => {
    const result = extractTOCHeadings(
      "# Title\n## Installation\n### Usage"
    );

    expect(result).toHaveLength(3);
    expect(result.map((heading) => heading.text)).toEqual([
      "Title",
      "Installation",
      "Usage",
    ]);
  });

  it("should extract heading levels correctly", () => {
    const result = extractTOCHeadings(
      "# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6"
    );

    expect(result.map((heading) => heading.level)).toEqual([
      1, 2, 3, 4, 5, 6,
    ]);
  });

  it("should generate slugs for extracted headings", () => {
    const result = extractTOCHeadings(
      "# My Project\n## Getting Started"
    );

    expect(result.map((heading) => heading.slug)).toEqual([
      "my-project",
      "getting-started",
    ]);
  });

  it("should record one-based line numbers", () => {
    const result = extractTOCHeadings(
      "# Title\n\n## Installation\n\n### Usage"
    );

    expect(result.map((heading) => heading.line)).toEqual([
      1, 3, 5,
    ]);
  });

  it("should extract Setext level-one headings", () => {
    const result = extractTOCHeadings(
      "Introduction\n============"
    );

    expect(result).toHaveLength(1);
    expect(result[0].text).toBe("Introduction");
    expect(result[0].level).toBe(1);
  });

  it("should extract Setext level-two headings", () => {
    const result = extractTOCHeadings(
      "Installation\n------------"
    );

    expect(result).toHaveLength(1);
    expect(result[0].text).toBe("Installation");
    expect(result[0].level).toBe(2);
  });

  it("should ignore headings inside fenced code blocks", () => {
    const result = extractTOCHeadings(
      "# Introduction\n\n```md\n## Fake Heading\n```\n\n## Installation"
    );

    expect(result.map((heading) => heading.text)).toEqual([
      "Introduction",
      "Installation",
    ]);
  });

  it("should ignore headings inside tilde-fenced code blocks", () => {
    const result = extractTOCHeadings(
      "# Introduction\n\n~~~md\n## Fake Heading\n~~~\n\n## Usage"
    );

    expect(result.map((heading) => heading.text)).toEqual([
      "Introduction",
      "Usage",
    ]);
  });

  it("should support code fences with more than three characters", () => {
    const result = extractTOCHeadings(
      "# Introduction\n\n````md\n## Fake Heading\n````\n\n## Usage"
    );

    expect(result.map((heading) => heading.text)).toEqual([
      "Introduction",
      "Usage",
    ]);
  });

  it("should ignore headings in an unclosed code block", () => {
    const result = extractTOCHeadings(
      "# Introduction\n```md\n## Fake Heading"
    );

    expect(result.map((heading) => heading.text)).toEqual([
      "Introduction",
    ]);
  });

  it("should support Windows line endings", () => {
    const result = extractTOCHeadings(
      "# Introduction\r\n## Installation\r\n### Usage"
    );

    expect(result.map((heading) => heading.text)).toEqual([
      "Introduction",
      "Installation",
      "Usage",
    ]);
  });

  it("should remove inline formatting from heading text", () => {
    const result = extractTOCHeadings(
      "## **Important** Documentation"
    );

    expect(result[0].text).toBe("Important Documentation");
  });

  it("should generate unique slugs for duplicate headings", () => {
    const result = extractTOCHeadings(
      "## Installation\n## Installation\n## Installation"
    );

    expect(result.map((heading) => heading.slug)).toEqual([
      "installation",
      "installation-1",
      "installation-2",
    ]);
  });

  it("should return an empty array when no headings exist", () => {
    expect(
      extractTOCHeadings("This is a paragraph without headings.")
    ).toEqual([]);
  });

  it("should ignore headings with more than three leading spaces", () => {
    const result = extractTOCHeadings(
      "    ## Not a heading\n## Valid heading"
    );

    expect(result.map((heading) => heading.text)).toEqual([
      "Valid heading",
    ]);
  });
});

describe("filterTOCHeadings", () => {
  const headings: TOCHeading[] = [
    { text: "Title", level: 1, slug: "title", line: 1 },
    { text: "Overview", level: 2, slug: "overview", line: 2 },
    { text: "Features", level: 3, slug: "features", line: 3 },
    { text: "Details", level: 4, slug: "details", line: 4 },
    { text: "Advanced", level: 5, slug: "advanced", line: 5 },
    { text: "Notes", level: 6, slug: "notes", line: 6 },
  ];

  it("should filter headings using default levels 2 to 4", () => {
    const result = filterTOCHeadings(headings);

    expect(result.map((heading) => heading.text)).toEqual([
      "Overview",
      "Features",
      "Details",
    ]);
  });

  it("should filter using custom minimum and maximum levels", () => {
    const result = filterTOCHeadings(headings, 1, 3);

    expect(result.map((heading) => heading.level)).toEqual([
      1, 2, 3,
    ]);
  });

  it("should return only level-two headings when min and max are equal", () => {
    const result = filterTOCHeadings(headings, 2, 2);

    expect(result.map((heading) => heading.text)).toEqual([
      "Overview",
    ]);
  });

  it("should return an empty array when no headings match", () => {
    expect(filterTOCHeadings(headings, 7, 8)).toEqual([]);
  });

  it("should preserve the original heading objects", () => {
    const result = filterTOCHeadings(headings, 2, 2);

    expect(result[0]).toBe(headings[1]);
  });
});

describe("generateTOC", () => {
  const markdown = [
    "# My Project",
    "",
    "## Overview",
    "### Features",
    "#### Details",
    "##### Advanced Details",
    "## Installation",
  ].join("\n");

  it("should generate a TOC with the default title", () => {
    const result = generateTOC(markdown);

    expect(result.markdown).toContain("## Table of Contents");
  });

  it("should include headings from levels two to four by default", () => {
    const result = generateTOC(markdown);

    expect(result.headings.map((heading) => heading.text)).toEqual([
      "Overview",
      "Features",
      "Details",
      "Installation",
    ]);
  });

  it("should return the correct heading count", () => {
    const result = generateTOC(markdown);

    expect(result.headingCount).toBe(4);
    expect(result.headingCount).toBe(result.headings.length);
  });

  it("should support a custom TOC title", () => {
    const result = generateTOC(markdown, {
      title: "Contents",
    });

    expect(result.markdown).toContain("## Contents");
  });

  it("should omit the TOC title when includeTitle is false", () => {
    const result = generateTOC(markdown, {
      includeTitle: false,
    });

    expect(result.markdown).not.toContain("Table of Contents");
  });

  it("should support a custom bullet style", () => {
    const result = generateTOC(markdown, {
      bulletStyle: "*",
    });

    expect(result.markdown).toContain("* [Overview](#overview)");
  });

  it("should support plus as a bullet style", () => {
    const result = generateTOC(markdown, {
      bulletStyle: "+",
    });

    expect(result.markdown).toContain("+ [Overview](#overview)");
  });

  it("should support custom heading level ranges", () => {
    const result = generateTOC(markdown, {
      minLevel: 1,
      maxLevel: 2,
    });

    expect(result.headings.map((heading) => heading.level)).toEqual([
      1, 2, 2,
    ]);
  });

  it("should generate nested indentation", () => {
    const result = generateTOC(markdown, {
      minLevel: 2,
      maxLevel: 4,
      indentSize: 2,
    });

    expect(result.markdown).toContain("- [Overview](#overview)");
    expect(result.markdown).toContain("  - [Features](#features)");
    expect(result.markdown).toContain(
      "    - [Details](#details)"
    );
  });

  it("should support a custom indentation size", () => {
    const result = generateTOC(markdown, {
      indentSize: 4,
    });

    expect(result.markdown).toContain("    - [Features](#features)");
  });

  it("should generate an empty TOC when no headings match", () => {
    const result = generateTOC("A paragraph without headings.");

    expect(result.headingCount).toBe(0);
    expect(result.headings).toEqual([]);
    expect(result.markdown).toBe("## Table of Contents\n");
  });

  it("should generate only heading links when title is disabled", () => {
    const result = generateTOC("## Overview", {
      includeTitle: false,
    });

    expect(result.markdown).toBe("- [Overview](#overview)");
  });

  it("should throw for an invalid minimum heading level", () => {
    expect(() =>
      generateTOC(markdown, { minLevel: 0 })
    ).toThrow("Invalid heading level range.");
  });

  it("should throw for an invalid maximum heading level", () => {
    expect(() =>
      generateTOC(markdown, { maxLevel: 7 })
    ).toThrow("Invalid heading level range.");
  });

  it("should throw when minimum level exceeds maximum level", () => {
    expect(() =>
      generateTOC(markdown, {
        minLevel: 4,
        maxLevel: 2,
      })
    ).toThrow("Invalid heading level range.");
  });

  it("should throw when heading levels are not integers", () => {
    expect(() =>
      generateTOC(markdown, {
        minLevel: 2.5,
      })
    ).toThrow("Invalid heading level range.");
  });

  it("should throw for a negative indentation size", () => {
    expect(() =>
      generateTOC(markdown, {
        indentSize: -1,
      })
    ).toThrow("Indent size must be a non-negative integer.");
  });

  it("should throw when indentation size is not an integer", () => {
    expect(() =>
      generateTOC(markdown, {
        indentSize: 1.5,
      })
    ).toThrow("Indent size must be a non-negative integer.");
  });
});

describe("generateTOCFromHeadings", () => {
  const headings: TOCHeading[] = [
    { text: "Overview", level: 2, slug: "overview", line: 1 },
    { text: "Features", level: 3, slug: "features", line: 2 },
    { text: "Installation", level: 2, slug: "installation", line: 3 },
  ];

  it("should generate a TOC from supplied headings", () => {
    const result = generateTOCFromHeadings(headings);

    expect(result.markdown).toContain("[Overview](#overview)");
    expect(result.markdown).toContain("[Features](#features)");
  });

  it("should return the correct heading count", () => {
    const result = generateTOCFromHeadings(headings);

    expect(result.headingCount).toBe(3);
  });

  it("should filter headings by the selected level range", () => {
    const result = generateTOCFromHeadings(headings, {
      minLevel: 3,
      maxLevel: 3,
    });

    expect(result.headings.map((heading) => heading.text)).toEqual([
      "Features",
    ]);
  });

  it("should support custom titles", () => {
    const result = generateTOCFromHeadings(headings, {
      title: "Project Contents",
    });

    expect(result.markdown).toContain("## Project Contents");
  });

  it("should support disabling the title", () => {
    const result = generateTOCFromHeadings(headings, {
      includeTitle: false,
    });

    expect(result.markdown).not.toContain("Table of Contents");
  });

  it("should generate unique slugs for duplicate headings", () => {
    const duplicateHeadings: TOCHeading[] = [
      { text: "Setup", level: 2, slug: "setup", line: 1 },
      { text: "Setup", level: 2, slug: "setup", line: 2 },
    ];

    const result = generateTOCFromHeadings(duplicateHeadings);

    expect(result.headings.map((heading) => heading.slug)).toEqual([
      "setup",
      "setup-1",
    ]);
  });

  it("should support custom bullet styles", () => {
    const result = generateTOCFromHeadings(headings, {
      bulletStyle: "+",
    });

    expect(result.markdown).toContain("+ [Overview](#overview)");
  });

  it("should return an empty result for an empty heading array", () => {
    const result = generateTOCFromHeadings([]);

    expect(result.headings).toEqual([]);
    expect(result.headingCount).toBe(0);
  });
});

describe("insertTOC", () => {
  it("should insert the TOC after the first H1 heading", () => {
    const markdown = [
      "# My Project",
      "",
      "## Overview",
      "## Installation",
    ].join("\n");

    const result = insertTOC(markdown);

    expect(result.indexOf("# My Project")).toBeLessThan(
      result.indexOf("Table of Contents")
    );
    expect(result.indexOf("Table of Contents")).toBeLessThan(
      result.indexOf("[Overview](#overview)")
    );
  });

  it("should insert the TOC before the remaining document content", () => {
    const markdown =
      "# My Project\n\nIntroduction paragraph.\n\n## Overview\n\nProject details.";

    const result = insertTOC(markdown);

    expect(result.indexOf("Table of Contents")).toBeLessThan(
      result.indexOf("Introduction paragraph.")
    );
  });

  it("should support documents without an H1 heading", () => {
    const markdown = "## Overview\n\nSome content.";

    const result = insertTOC(markdown);

    expect(result).toContain("Table of Contents");
    expect(result).toContain("#overview");
  });

  it("should recognize a Setext H1 heading", () => {
    const markdown =
      "My Project\n===========\n\n## Overview";

    const result = insertTOC(markdown);

    expect(result.indexOf("My Project")).toBeLessThan(
      result.indexOf("Table of Contents")
    );
  });

  it("should not treat headings inside code blocks as document headings", () => {
    const markdown =
      "```md\n# Fake Title\n```\n\n# Real Title\n\n## Overview";

    const result = insertTOC(markdown);

    expect(result.indexOf("Real Title")).toBeLessThan(
      result.indexOf("Table of Contents")
    );
  });

  it("should preserve the original Markdown content", () => {
    const markdown =
      "# My Project\n\nIntroduction paragraph.\n\n## Overview\n\nProject details.";

    const result = insertTOC(markdown);

    expect(result).toContain("Introduction paragraph.");
    expect(result).toContain("Project details.");
    expect(result).toContain("## Overview");
  });

  it("should return the original Markdown when no TOC headings match", () => {
    const markdown = "# My Project\n\nA simple paragraph.";

    expect(insertTOC(markdown)).toBe(markdown);
  });

  it("should append a final newline after insertion", () => {
    const markdown = "# My Project\n\n## Overview";

    const result = insertTOC(markdown);

    expect(result.endsWith("\n")).toBe(true);
  });
});

describe("hasTOCHeadings", () => {
  it("should return true when level-two headings exist", () => {
    expect(hasTOCHeadings("## Overview")).toBe(true);
  });

  it("should return true when level-three headings exist", () => {
    expect(hasTOCHeadings("### Features")).toBe(true);
  });

  it("should return false when only an H1 heading exists", () => {
    expect(hasTOCHeadings("# My Project")).toBe(false);
  });

  it("should return false when no headings exist", () => {
    expect(hasTOCHeadings("Just a paragraph.")).toBe(false);
  });

  it("should ignore headings inside code blocks", () => {
    expect(
      hasTOCHeadings("```md\n## Fake Heading\n```")
    ).toBe(false);
  });

  it("should respect custom heading level ranges", () => {
    expect(
      hasTOCHeadings("# My Project", {
        minLevel: 1,
        maxLevel: 1,
      })
    ).toBe(true);
  });

  it("should return false when headings fall outside the selected range", () => {
    expect(
      hasTOCHeadings("##### Advanced", {
        minLevel: 2,
        maxLevel: 4,
      })
    ).toBe(false);
  });
});
