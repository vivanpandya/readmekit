
"use client";

import { useState } from "react";

import {
  BookOpen,
  Check,
  FileCode2,
} from "lucide-react";

export const SAMPLE_MARKDOWN = `# My Awesome Project

A brief description of what this project does and who it's for.

## Features

- Easy to use
- Fast and reliable
- Open source
- Fully customizable

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- React

## Installation

Clone the project:

\`\`\`bash
git clone https://github.com/username/project.git
\`\`\`

Navigate to the project directory:

\`\`\`bash
cd project
\`\`\`

Install dependencies:

\`\`\`bash
npm install
\`\`\`

Start the development server:

\`\`\`bash
npm run dev
\`\`\`

## Usage

Import the required component:

\`\`\`tsx
import MyComponent from "./MyComponent";

export default function App() {
  return <MyComponent />;
}
\`\`\`

## Project Structure

\`\`\`text
my-project/
├── src/
│   ├── app/
│   └── components/
├── public/
├── package.json
└── README.md
\`\`\`

## Contributing

Contributions are always welcome!

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Submit a pull request.

## License

This project is licensed under the MIT License.
`;

interface SampleButtonProps {
  onLoad: (sample: string) => void;
  disabled?: boolean;
  className?: string;
}

export default function SampleButton({
  onLoad,
  disabled = false,
  className = "",
}: SampleButtonProps) {
  const [loaded, setLoaded] = useState(false);

  const handleLoadSample = () => {
    if (disabled) return;

    onLoad(SAMPLE_MARKDOWN);
    setLoaded(true);

    window.setTimeout(() => {
      setLoaded(false);
    }, 2000);
  };

  return (
    <button
      type="button"
      onClick={handleLoadSample}
      disabled={disabled}
      aria-label="Load sample README"
      className={`
        inline-flex h-9 items-center justify-center gap-2
        rounded-lg border border-border
        bg-surface px-3
        text-xs font-medium text-[#C9D1D9]
        transition-colors
        hover:border-[#8B949E]
        hover:bg-secondary
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${className}
      `}
    >
      {loaded ? (
        <>
          <Check size={14} className="text-privacy" />
          Sample Loaded
        </>
      ) : (
        <>
          <BookOpen size={14} />
          Load Sample
          <FileCode2 size={13} className="text-muted-foreground" />
        </>
      )}
    </button>
  );
}
