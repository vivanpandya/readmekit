# AGENTS.md — ReadmeKit

## 1. Project Overview

ReadmeKit is a privacy-first, browser-based toolkit for creating, converting, editing, formatting, and managing GitHub README.md files.

### Core Principles

- 100% client-side processing.
- No backend servers for file processing.
- No external API calls for document conversion or processing.
- User files should remain in the browser.
- Prefer browser-native APIs and Web Workers for expensive operations.
- Keep the application fast, accessible, responsive, and easy to maintain.

## 2. Technology Stack

Use the existing project dependencies and conventions.

- Framework: Next.js App Router
- Language: TypeScript
- UI: React
- Styling: Tailwind CSS v4
- Components: shadcn/ui
- Icons: lucide-react
- State Management: Zustand
- Markdown Processing: Turndown and related Markdown utilities
- DOCX Processing: Mammoth
- ZIP Generation: JSZip
- Testing: Vitest

Do not introduce a new library when an existing dependency or browser API can solve the problem.

## 3. Project Architecture

Follow the existing folder structure.

```text
src/
├── app/
│   ├── tools/
│   └── ...
├── components/
├── config/
├── features/
│   ├── docx-to-readme/
│   ├── split-readme/
│   ├── readme-builder/
│   ├── table-generator/
│   ├── mermaid-editor/
│   └── readme-formatter/
├── hooks/
├── lib/
│   ├── storage/
│   ├── zip/
│   └── ...
├── store/
├── types/
└── workers/
    ├── docx.worker.ts
    ├── markdown.worker.ts
    └── zip.worker.ts
```

### Architecture Rules

- Keep feature-specific components, hooks, and types inside their respective feature folders.
- Put shared components inside `src/components/`.
- Put reusable hooks inside `src/hooks/`.
- Put shared utility functions inside `src/lib/`.
- Put application-wide types inside `src/types/`.
- Keep tool metadata and predefined configurations inside `src/config/`.
- Keep global Zustand stores inside `src/store/`.
- Keep background processing logic inside `src/workers/`.
- Avoid creating duplicate files or utilities.
- Follow existing import aliases and naming conventions.

## 4. Coding Standards

### TypeScript

- Use TypeScript for all application code.
- Prefer explicit types for public functions, component props, and shared data structures.
- Avoid `any`.
- Use `unknown` when the type is not known.
- Use interfaces for object contracts where appropriate.
- Use type aliases for unions and utility types.
- Use `import type` for type-only imports.
- Avoid duplicate type definitions.
- Reuse shared types from `src/types/` and feature-level `types.ts` files.

### React and Next.js

- Use functional components and React hooks.
- Use Server Components by default.
- Add `"use client"` only when client-side functionality is required.
- Use Next.js App Router conventions.
- Avoid unnecessary component state and effects.
- Keep components focused and reusable.
- Do not access browser-only APIs during server rendering.

### Naming Conventions

- Components: `PascalCase`
- Functions and variables: `camelCase`
- Types and interfaces: `PascalCase`
- Constants: `UPPER_SNAKE_CASE`
- Hooks: `use-kebab-case.ts`
- Components: `kebab-case.tsx`
- Utilities: `kebab-case.ts`
- Workers: `feature.worker.ts`

## 5. UI and Design System

ReadmeKit uses a GitHub Dark-inspired interface.

### Design Tokens

| Token | Value |
|---|---|
| Canvas | `#0D1117` |
| Surface | `#161B22` |
| Border | `#30363D` |
| Primary Text | `#E6EDF3` |
| Muted Text | `#8B949E` |
| Primary Blue | `#2F81F7` |
| Privacy Green | `#10B981` |

### Typography

- Geist Sans for the application interface.
- JetBrains Mono for code and Markdown previews.

### UI Guidelines

- Dark mode only.
- Maintain consistent spacing, typography, and component styling.
- Use accessible labels and keyboard interactions.
- Provide clear loading, success, empty, and error states.
- Support responsive layouts.
- Avoid unnecessary visual complexity.
- Reuse existing shadcn/ui components wherever possible.

## 6. Privacy and Security

Privacy is a core product requirement.

- Process uploaded files locally in the browser.
- Never upload user documents to an external server.
- Never transmit document content to external APIs.
- Do not introduce analytics or tracking that captures document contents.
- Validate uploaded file types and sizes.
- Sanitize user-generated filenames and paths.
- Avoid unsafe HTML rendering.
- Sanitize HTML before rendering untrusted converted content.
- Do not expose environment variables or secrets.
- Keep sensitive user content out of console logs.

## 7. Web Workers

Use Web Workers for expensive operations that could block the UI.

Existing workers:

- `docx.worker.ts`: DOCX-to-HTML conversion.
- `markdown.worker.ts`: Markdown content analysis.
- `zip.worker.ts`: ZIP archive generation.

### Worker Guidelines

- Keep worker logic independent of React components.
- Define typed request and response messages.
- Include request IDs to associate responses with requests.
- Handle errors and invalid inputs.
- Avoid accessing DOM APIs inside workers.
- Keep worker communication predictable.
- Use transferable objects where appropriate.
- Ensure worker URLs follow Next.js-compatible bundling conventions.

## 8. State Management and Storage

Use Zustand for shared application state.

- Avoid duplicating state across multiple stores.
- Persist only the data that needs to survive reloads.
- Use localStorage for lightweight preferences.
- Use IndexedDB for larger browser-side data and file blobs.
- Handle unavailable browser storage gracefully.
- Avoid storing large files in localStorage.
- Keep persistence and hydration behavior consistent.

## 9. File Processing

- Validate file extensions and MIME types.
- Enforce configured upload size limits.
- Handle malformed or unsupported files gracefully.
- Release object URLs when they are no longer needed.
- Avoid unnecessary file copies in memory.
- Preserve document structure wherever possible.
- Display meaningful errors instead of silently failing.

## 10. Markdown Guidelines

- Preserve valid Markdown syntax.
- Escape special characters when generating tables.
- Preserve code fences during formatting and splitting.
- Handle headings, lists, links, images, and tables carefully.
- Keep generated README content readable.
- Avoid destructive formatting changes.
- Ensure generated Markdown can be copied and downloaded.

## 11. Performance and Accessibility

- Use lazy loading where appropriate.
- Avoid unnecessary re-renders.
- Debounce expensive input processing.
- Use Web Workers for CPU-intensive tasks.
- Avoid unnecessarily large dependencies.
- Use semantic HTML.
- Provide keyboard-accessible controls.
- Maintain sufficient color contrast.
- Include meaningful accessible labels.

## 12. Testing and Code Quality

Before completing a code change:

1. Run TypeScript checks.
2. Run relevant tests.
3. Run ESLint when applicable.
4. Run Prettier checks.
5. Verify the affected feature manually when possible.

Useful commands:

```bash
npx tsc --noEmit
npx vitest run
npx eslint .
npx prettier --check .
```

Do not claim that a check passed unless it was actually executed successfully.

## 13. Rules for AI Coding Agents

Before modifying code:

1. Inspect the existing implementation.
2. Understand the related types and dependencies.
3. Follow the established folder structure.
4. Check whether a reusable utility or component already exists.
5. Identify potential impacts on related features.

While modifying code:

- Make focused changes.
- Preserve existing functionality.
- Avoid unnecessary refactoring.
- Do not create duplicate utilities, types, or components.
- Do not silently remove existing features.
- Do not introduce backend processing or external APIs.
- Do not modify unrelated configuration files.
- Do not install dependencies without a clear technical reason.

After modifying code:

- Explain the files changed.
- Mention important implementation decisions.
- Report any checks that were run.
- Identify remaining limitations or known issues.
- Do not claim functionality is complete if it has not been tested.

## 14. Git Guidelines

- Use meaningful commit messages.
- Keep commits focused.
- Never commit secrets or environment files.
- Do not commit `node_modules`, build outputs, or generated cache files.
- Do not rewrite Git history unless explicitly requested.
- Do not force-push without explicit approval.

## 15. Development Philosophy

Build ReadmeKit as a reliable, maintainable, privacy-first application.

Prioritize:

1. Correctness
2. Privacy
3. Maintainability
4. Performance
5. Accessibility
6. User experience

When uncertain, inspect the existing codebase and follow its established patterns instead of introducing a new architecture.