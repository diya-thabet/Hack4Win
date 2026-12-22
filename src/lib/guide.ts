// The manual: its pages, their order, and the medical words each one uses.
// The text is in src/i18n/guide, the pictures come from scripts/shots.mjs.
export const GROUPS = {
  start: ["start", "how"],
  doctor: ["today", "patients", "file", "overview", "messages", "assistant", "reports", "box"],
  patient: ["patient"],
  student: ["training"],
  help: ["help"],
} as const;

export type GroupId = keyof typeof GROUPS;
export type PageId = (typeof GROUPS)[GroupId][number];
export const PAGES = Object.values(GROUPS).flat() as PageId[];
export const isPage = (value: string): value is PageId => (PAGES as string[]).includes(value);

export const WORDS = {
  start: ["twin"],
  how: ["twin", "habit", "news2", "anomaly"],
  today: ["samu"],
  patients: ["complication"],
  file: ["pulse", "breathing", "temperature", "oxygen", "pressure", "news2"],
  overview: ["phq2", "news2"],
  messages: ["empathy", "nurse", "eccs"],
  assistant: [],
  reports: ["saed"],
  box: ["news2"],
  patient: ["samu", "phq2"],
  training: ["nurse", "eccs"],
  help: [],
} as const satisfies Record<PageId, readonly string[]>;

export type Section = {
  title: string;
  text?: string[];
  /** Things to do, in order. */
  steps?: string[];
  /** What the numbers on the picture mean. */
  marks?: string[];
  table?: { head: string[]; rows: string[][] };
  note?: string;
};
export type GuideText = {
  ui: Record<"title" | "intro" | "contents" | "words" | "allWords" | "enlarge" | "previous" | "next" | "picture" | "try", string>;
  groups: Record<GroupId, string>;
  pages: Record<PageId, { title: string; lead: string; sections: Record<string, Section> }>;
};
