
export type MermaidTemplateCategory =
  | "Flowchart"
  | "Sequence"
  | "Class"
  | "Entity Relationship"
  | "State"
  | "Gantt"
  | "Pie"
  | "Git";

export interface MermaidTemplate {
  id: string;
  name: string;
  description: string;
  category: MermaidTemplateCategory;
  code: string;
}

export const MERMAID_TEMPLATES: MermaidTemplate[] = [
  {
    id: "basic-flowchart",
    name: "Basic Flowchart",
    description: "A simple flowchart showing a process from start to end.",
    category: "Flowchart",
    code: `flowchart TD
    A([Start]) --> B[Process]
    B --> C{Decision}
    C -->|Yes| D[Success]
    C -->|No| E[Try Again]
    D --> F([End])
    E --> B`,
  },
  {
    id: "user-authentication",
    name: "User Authentication",
    description: "Visualize a basic user login and authentication flow.",
    category: "Flowchart",
    code: `flowchart TD
    A([Start]) --> B[Enter Credentials]
    B --> C{Valid Credentials?}
    C -->|Yes| D[Generate Session]
    C -->|No| E[Show Error]
    E --> B
    D --> F[Dashboard]
    F --> G([End])`,
  },
  {
    id: "sequence-diagram",
    name: "Sequence Diagram",
    description: "Show interactions between users and system components.",
    category: "Sequence",
    code: `sequenceDiagram
    actor User
    participant Frontend
    participant Backend
    participant Database

    User->>Frontend: Submit Request
    Frontend->>Backend: Send API Request
    Backend->>Database: Query Data
    Database-->>Backend: Return Data
    Backend-->>Frontend: API Response
    Frontend-->>User: Display Result`,
  },
  {
    id: "class-diagram",
    name: "Class Diagram",
    description: "Represent classes, properties, methods, and relationships.",
    category: "Class",
    code: `classDiagram
    class User {
      +String name
      +String email
      +login()
      +logout()
    }

    class Admin {
      +manageUsers()
      +deleteUser()
    }

    User <|-- Admin`,
  },
  {
    id: "er-diagram",
    name: "Entity Relationship Diagram",
    description: "Visualize database entities and their relationships.",
    category: "Entity Relationship",
    code: `erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : included_in

    USER {
      int id PK
      string name
      string email
    }

    ORDER {
      int id PK
      int user_id FK
      date order_date
    }

    PRODUCT {
      int id PK
      string name
      float price
    }`,
  },
  {
    id: "state-diagram",
    name: "State Diagram",
    description: "Show different states and transitions of a system.",
    category: "State",
    code: `stateDiagram-v2
    [*] --> Idle
    Idle --> Processing: Start
    Processing --> Completed: Success
    Processing --> Failed: Error
    Failed --> Idle: Retry
    Completed --> [*]`,
  },
  {
    id: "gantt-chart",
    name: "Gantt Chart",
    description: "Plan project tasks and visualize their timelines.",
    category: "Gantt",
    code: `gantt
    title Project Development Timeline
    dateFormat YYYY-MM-DD

    section Planning
    Requirements     :a1, 2026-01-01, 5d
    Design           :a2, after a1, 5d

    section Development
    Frontend         :b1, after a2, 10d
    Backend          :b2, after a2, 12d

    section Testing
    Testing          :c1, after b1, 5d
    Deployment       :c2, after c1, 2d`,
  },
  {
    id: "pie-chart",
    name: "Pie Chart",
    description: "Display proportions across different categories.",
    category: "Pie",
    code: `pie showData
    title Project Technology Distribution
    "Frontend" : 40
    "Backend" : 30
    "Database" : 20
    "Testing" : 10`,
  },
  {
    id: "git-graph",
    name: "Git Graph",
    description: "Visualize branches, commits, merges, and releases.",
    category: "Git",
    code: `gitGraph
    commit id: "Initial Commit"
    branch development
    checkout development
    commit id: "Add Features"
    commit id: "Fix Bugs"
    checkout main
    merge development
    commit id: "Release v1.0"`,
  },
];

export const MERMAID_TEMPLATE_CATEGORIES: MermaidTemplateCategory[] = [
  "Flowchart",
  "Sequence",
  "Class",
  "Entity Relationship",
  "State",
  "Gantt",
  "Pie",
  "Git",
];

export const getMermaidTemplateById = (
  id: string
): MermaidTemplate | undefined => {
  return MERMAID_TEMPLATES.find((template) => template.id === id);
};

export const getMermaidTemplatesByCategory = (
  category: MermaidTemplateCategory
): MermaidTemplate[] => {
  return MERMAID_TEMPLATES.filter(
    (template) => template.category === category
  );
};
