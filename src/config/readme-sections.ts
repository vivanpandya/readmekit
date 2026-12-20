
export type ReadmeSectionCategory =
  | "Introduction"
  | "Project Details"
  | "Technical"
  | "Community"
  | "Other";

export interface ReadmeSection {
  id: string;
  title: string;
  description: string;
  category: ReadmeSectionCategory;
  defaultContent: string;
  required?: boolean;
}

export const README_SECTIONS: ReadmeSection[] = [
  {
    id: "title",
    title: "Project Title",
    description: "Add your project name and a short tagline.",
    category: "Introduction",
    required: true,
    defaultContent: `# Project Name

> A short and meaningful description of your project.`,
  },
  {
    id: "badges",
    title: "Badges",
    description: "Display project status, license, version, and technology badges.",
    category: "Introduction",
    defaultContent: `![GitHub stars](https://img.shields.io/github/stars/username/repository)
![GitHub forks](https://img.shields.io/github/forks/username/repository)
![GitHub issues](https://img.shields.io/github/issues/username/repository)
![License](https://img.shields.io/github/license/username/repository)`,
  },
  {
    id: "demo",
    title: "Demo",
    description: "Add a live demo link or project screenshots.",
    category: "Introduction",
    defaultContent: `## Demo

**Live Demo:** [View Project](https://example.com)

![Project Preview](./assets/preview.png)`,
  },
  {
    id: "overview",
    title: "Overview",
    description: "Explain what your project does and why it exists.",
    category: "Introduction",
    defaultContent: `## Overview

Briefly describe your project, its purpose, and the problem it solves.

Explain what makes your project useful or different.`,
  },
  {
    id: "features",
    title: "Features",
    description: "Highlight the main features of your project.",
    category: "Project Details",
    defaultContent: `## Features

- Feature 1
- Feature 2
- Feature 3
- Feature 4`,
  },
  {
    id: "tech-stack",
    title: "Tech Stack",
    description: "List the technologies, frameworks, and tools used.",
    category: "Technical",
    defaultContent: `## Tech Stack

**Frontend:** Technology 1, Technology 2

**Backend:** Technology 3, Technology 4

**Database:** Technology 5

**Tools:** Tool 1, Tool 2`,
  },
  {
    id: "installation",
    title: "Installation",
    description: "Provide instructions to install and configure the project.",
    category: "Technical",
    defaultContent: `## Installation

1. Clone the repository:

   \`\`\`bash
   git clone https://github.com/username/repository.git
   \`\`\`

2. Navigate to the project directory:

   \`\`\`bash
   cd repository
   \`\`\`

3. Install dependencies:

   \`\`\`bash
   npm install
   \`\`\``,
  },
  {
    id: "usage",
    title: "Usage",
    description: "Show users how to run and use your project.",
    category: "Technical",
    defaultContent: `## Usage

Start the development server:

\`\`\`bash
npm run dev
\`\`\`

Open the application and follow the instructions.`,
  },
  {
    id: "project-structure",
    title: "Project Structure",
    description: "Explain the organization of your project's files and folders.",
    category: "Technical",
    defaultContent: `## Project Structure

\`\`\`text
project/
├── src/
│   ├── components/
│   ├── app/
│   └── config/
├── public/
├── package.json
└── README.md
\`\`\``,
  },
  {
    id: "environment-variables",
    title: "Environment Variables",
    description: "Document the environment variables required to run the project.",
    category: "Technical",
    defaultContent: `## Environment Variables

Create a \`.env.local\` file in the root directory:

\`\`\`env
NEXT_PUBLIC_API_URL=your_api_url
DATABASE_URL=your_database_url
\`\`\`

Replace the example values with your own configuration.`,
  },
  {
    id: "api-reference",
    title: "API Reference",
    description: "Document available API endpoints and their usage.",
    category: "Technical",
    defaultContent: `## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/resource | Fetch resources |
| POST | /api/resource | Create a resource |

Add request parameters and response examples where needed.`,
  },
  {
    id: "screenshots",
    title: "Screenshots",
    description: "Show screenshots of your application.",
    category: "Project Details",
    defaultContent: `## Screenshots

| Home Page | Dashboard |
|---|---|
| ![Home](./assets/home.png) | ![Dashboard](./assets/dashboard.png) |`,
  },
  {
    id: "roadmap",
    title: "Roadmap",
    description: "Share planned features and future improvements.",
    category: "Project Details",
    defaultContent: `## Roadmap

- [x] Initial project setup
- [ ] Implement core features
- [ ] Add tests
- [ ] Improve documentation
- [ ] Release first stable version`,
  },
  {
    id: "contributing",
    title: "Contributing",
    description: "Explain how others can contribute to your project.",
    category: "Community",
    defaultContent: `## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Commit and push your changes.
5. Open a Pull Request.`,
  },
  {
    id: "tests",
    title: "Tests",
    description: "Explain how to run the project's test suite.",
    category: "Technical",
    defaultContent: `## Tests

Run the test suite:

\`\`\`bash
npm test
\`\`\`

Add details about your testing framework and coverage.`,
  },
  {
    id: "license",
    title: "License",
    description: "Specify the license under which the project is distributed.",
    category: "Other",
    defaultContent: `## License

This project is licensed under the [MIT License](LICENSE).`,
  },
  {
    id: "acknowledgements",
    title: "Acknowledgements",
    description: "Give credit to contributors, libraries, and resources.",
    category: "Community",
    defaultContent: `## Acknowledgements

- Thanks to all contributors.
- Built with the help of open-source tools and libraries.`,
  },
  {
    id: "contact",
    title: "Contact",
    description: "Provide ways for users to reach the project maintainers.",
    category: "Other",
    defaultContent: `## Contact

**Project Maintainer:** Your Name

**Email:** your.email@example.com

**GitHub:** [@username](https://github.com/username)`,
  },
];

export const README_SECTION_CATEGORIES: ReadmeSectionCategory[] = [
  "Introduction",
  "Project Details",
  "Technical",
  "Community",
  "Other",
];

export const getReadmeSectionById = (
  id: string
): ReadmeSection | undefined => {
  return README_SECTIONS.find((section) => section.id === id);
};

export const getReadmeSectionsByCategory = (
  category: ReadmeSectionCategory
): ReadmeSection[] => {
  return README_SECTIONS.filter(
    (section) => section.category === category
  );
};
