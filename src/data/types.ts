/** Typed shapes for the content that drives the terminal, the journey and the cards/modals. */

export interface SiteLink {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  role: string;
  city: string;
  email: string;
  /** Shown only in the terminal contact output and the footer, never in metadata. */
  phone: string;
  /** Professional summary (terminal whoami). */
  summary: string;
  /** Public path of the downloadable resume. The file may not exist yet. */
  resumePath: string;
  links: SiteLink[];
}

export interface ExperienceItem {
  type: "experience";
  /** true if this is the current role */
  now?: boolean;
  tag: string;
  title: string;
  company: string;
  period: string;
  place: string;
  summary: string;
  points: string[];
  tech: string[];
}

export interface ProjectItem {
  type: "project";
  /** hue used for the gradient thumbnail, 0-360 */
  hue: number;
  title: string;
  tag: string;
  summary: string;
  long: string;
  stats: [label: string, value: string][];
  tech: string[];
  links: [label: string, href: string][];
  url: string;
}

export interface SkillsItem {
  type: "skills";
  tag: string;
  title: string;
  summary: string;
  groups: [heading: string, items: string[]][];
}

export interface EducationItem {
  type: "education";
  tag: string;
  title: string;
  summary: string;
  chips: string[];
  entries: [when: string, headline: string, detail: string][];
}

export interface ResumeItem {
  type: "resume";
  title: string;
}

export type JourneyItem = ExperienceItem | ProjectItem | SkillsItem | EducationItem | ResumeItem;
