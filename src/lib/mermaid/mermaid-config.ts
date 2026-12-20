
export type MermaidTheme =
  | "default"
  | "dark"
  | "forest"
  | "neutral"
  | "base";

export type MermaidSecurityLevel =
  | "strict"
  | "loose"
  | "antiscript";

export type MermaidFlowchartDirection =
  | "TB"
  | "TD"
  | "BT"
  | "RL"
  | "LR";

export type MermaidCurveStyle =
  | "basis"
  | "linear"
  | "cardinal"
  | "step"
  | "monotoneX"
  | "monotoneY";

export interface MermaidFlowchartConfig {
  useMaxWidth: boolean;
  htmlLabels: boolean;
  curve: MermaidCurveStyle;
  nodeSpacing: number;
  rankSpacing: number;
  padding: number;
}

export interface MermaidSequenceConfig {
  actorMargin: number;
  messageMargin: number;
  mirrorActors: boolean;
  showSequenceNumbers: boolean;
  wrap: boolean;
  wrapPadding: number;
}

export interface MermaidGanttConfig {
  barHeight: number;
  barGap: number;
  topPadding: number;
  leftPadding: number;
  gridLineStartPadding: number;
  fontSize: number;
  sectionFontSize: number;
}

export interface MermaidERConfig {
  layoutDirection: "TB" | "LR";
  minEntityWidth: number;
  minEntityHeight: number;
  entityPadding: number;
  useMaxWidth: boolean;
}

export interface MermaidThemeVariables {
  primaryColor: string;
  primaryTextColor: string;
  primaryBorderColor: string;
  lineColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  background: string;
  mainBkg: string;
  nodeBorder: string;
  clusterBkg: string;
  titleColor: string;
  edgeLabelBackground: string;
  fontFamily: string;
  fontSize: string;
}

export interface MermaidConfig {
  startOnLoad: boolean;
  theme: MermaidTheme;
  securityLevel: MermaidSecurityLevel;
  logLevel: "fatal" | "error" | "warn" | "info" | "debug";
  suppressErrorRendering: boolean;
  flowchart: MermaidFlowchartConfig;
  sequence: MermaidSequenceConfig;
  gantt: MermaidGanttConfig;
  er: MermaidERConfig;
  themeVariables?: Partial<MermaidThemeVariables>;
}

export interface MermaidThemePreset {
  id: MermaidTheme;
  name: string;
  description: string;
  config: Partial<MermaidThemeVariables>;
}

export const MERMAID_DEFAULT_CONFIG: MermaidConfig = {
  startOnLoad: false,
  theme: "dark",
  securityLevel: "strict",
  logLevel: "error",
  suppressErrorRendering: true,

  flowchart: {
    useMaxWidth: true,
    htmlLabels: false,
    curve: "basis",
    nodeSpacing: 50,
    rankSpacing: 50,
    padding: 15,
  },

  sequence: {
    actorMargin: 50,
    messageMargin: 35,
    mirrorActors: true,
    showSequenceNumbers: false,
    wrap: true,
    wrapPadding: 10,
  },

  gantt: {
    barHeight: 20,
    barGap: 4,
    topPadding: 50,
    leftPadding: 75,
    gridLineStartPadding: 35,
    fontSize: 11,
    sectionFontSize: 11,
  },

  er: {
    layoutDirection: "TB",
    minEntityWidth: 100,
    minEntityHeight: 75,
    entityPadding: 15,
    useMaxWidth: true,
  },

  themeVariables: {
    primaryColor: "#1F6FEB",
    primaryTextColor: "#E6EDF3",
    primaryBorderColor: "#2F81F7",
    lineColor: "#8B949E",
    secondaryColor: "#161B22",
    tertiaryColor: "#0D1117",
    background: "#0D1117",
    mainBkg: "#161B22",
    nodeBorder: "#30363D",
    clusterBkg: "#161B22",
    titleColor: "#E6EDF3",
    edgeLabelBackground: "#161B22",
    fontFamily: "Geist Sans, sans-serif",
    fontSize: "14px",
  },
};

/**
 * Available Mermaid theme presets.
 */
export const MERMAID_THEME_PRESETS: MermaidThemePreset[] = [
  {
    id: "dark",
    name: "Dark",
    description: "Dark theme suitable for GitHub Dark interfaces.",
    config: {
      primaryColor: "#1F6FEB",
      primaryTextColor: "#E6EDF3",
      primaryBorderColor: "#2F81F7",
      lineColor: "#8B949E",
      background: "#0D1117",
      mainBkg: "#161B22",
      nodeBorder: "#30363D",
      fontFamily: "Geist Sans, sans-serif",
    },
  },
  {
    id: "default",
    name: "Default",
    description: "Mermaid's standard theme.",
    config: {},
  },
  {
    id: "forest",
    name: "Forest",
    description: "Green-themed diagram appearance.",
    config: {},
  },
  {
    id: "neutral",
    name: "Neutral",
    description: "Minimal neutral diagram appearance.",
    config: {},
  },
  {
    id: "base",
    name: "Base",
    description: "Customizable base Mermaid theme.",
    config: {},
  },
];

/**
 * Supported Mermaid diagram types.
 */
export const MERMAID_DIAGRAM_TYPES = [
  "flowchart",
  "sequence",
  "class",
  "state",
  "er",
  "gantt",
  "pie",
  "git",
  "mindmap",
  "timeline",
  "journey",
  "quadrant",
  "requirement",
  "sankey",
  "xychart",
  "block",
] as const;

export type MermaidDiagramType =
  (typeof MERMAID_DIAGRAM_TYPES)[number];

/**
 * Default Mermaid editor source.
 */
export const MERMAID_DEFAULT_CODE = `flowchart TD
    A["Start"] --> B["Write your idea"]
    B --> C["Generate diagram"]
    C --> D["Export diagram"]
`;

/**
 * Get a theme preset by ID.
 */
export function getMermaidThemePreset(
  theme: MermaidTheme
): MermaidThemePreset | undefined {
  return MERMAID_THEME_PRESETS.find(
    (preset) => preset.id === theme
  );
}

/**
 * Create a Mermaid configuration with custom overrides.
 */
export function createMermaidConfig(
  overrides: Partial<MermaidConfig> = {}
): MermaidConfig {
  return {
    ...MERMAID_DEFAULT_CONFIG,
    ...overrides,

    flowchart: {
      ...MERMAID_DEFAULT_CONFIG.flowchart,
      ...overrides.flowchart,
    },

    sequence: {
      ...MERMAID_DEFAULT_CONFIG.sequence,
      ...overrides.sequence,
    },

    gantt: {
      ...MERMAID_DEFAULT_CONFIG.gantt,
      ...overrides.gantt,
    },

    er: {
      ...MERMAID_DEFAULT_CONFIG.er,
      ...overrides.er,
    },

    themeVariables: {
      ...MERMAID_DEFAULT_CONFIG.themeVariables,
      ...overrides.themeVariables,
    },
  };
}

/**
 * Check whether a diagram type is supported.
 */
export function isMermaidDiagramType(
  type: string
): type is MermaidDiagramType {
  return (
    MERMAID_DIAGRAM_TYPES as readonly string[]
  ).includes(type);
}

/**
 * Get the default Mermaid configuration.
 */
export function getDefaultMermaidConfig(): MermaidConfig {
  return createMermaidConfig();
}

export default MERMAID_DEFAULT_CONFIG;
