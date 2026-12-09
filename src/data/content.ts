import type { JourneyItem, SiteConfig } from "./types";

/**
 * Edit your details here. Nothing else in the app should need to change when
 * this file changes — components read from here and from `journey` below.
 */
export const site: SiteConfig = {
  name: "Nitin Pandey",
  role: "Software Development Engineer",
  city: "Noida, India",
  email: "nitinpandey.dev@gmail.com",
  links: [
    // TODO: replace these placeholder URLs with your real profiles (see README).
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "X / Twitter", href: "https://x.com/" },
  ],
};

export const journey: JourneyItem[] = [
  {
    type: "experience",
    now: true,
    tag: "Experience · Now",
    title: "Software Development Engineer",
    company: "CG Infinity",
    period: "Oct 2026 — Present",
    place: "Noida, India",
    summary: "Building physician workflow modules for a production healthcare mobile app.",
    points: [
      "Developed core physician workflow modules for a production-grade healthcare mobile application using React Native, Expo and Redux Toolkit.",
      "Integrated REST APIs, centralized state management, file uploads/downloads, form validation and push notifications.",
    ],
    tech: ["React Native", "Expo", "Redux Toolkit", "REST APIs"],
  },
  {
    type: "experience",
    tag: "Experience",
    title: "Software Development Engineer Intern",
    company: "CG Infinity",
    period: "Oct 2025 — Oct 2026",
    place: "Noida, India",
    summary:
      "Helped move an internal HRMS to a layered .NET architecture and built trading-platform logic.",
    points: [
      "Helped migrate an internal HRMS to a six-layer .NET N-tier architecture.",
      "Refactored leave management logic and data access patterns.",
      "Implemented business logic for a metals storage and trading platform using ASP.NET MVC and CQRS.",
    ],
    tech: [".NET", "ASP.NET MVC", "CQRS", "N-tier"],
  },
  {
    type: "project",
    hue: 28,
    title: "RecruitBit",
    tag: "Project · AI hiring",
    summary:
      "AI hiring platform with real-time transcription, multi-role workflows and interview analytics.",
    long: "An AI hiring platform with real-time transcription, multi-role workflows, candidate evaluation and interview analytics.",
    stats: [
      ["Live", "Transcription"],
      ["Access", "Multi-role"],
      ["Insight", "Analytics"],
    ],
    tech: ["Next.js", "TypeScript", "OpenAI API", "PostgreSQL", "Prisma", "WebSockets"],
    links: [
      ["Live demo", "https://github.com/"],
      ["Source", "https://github.com/"],
    ],
    url: "projects/recruitbit",
  },
  {
    type: "project",
    hue: 168,
    title: "CollabScript",
    tag: "Project · Real-time",
    summary:
      "A multi-user collaborative code editor with rooms, multi-file sync and code execution.",
    long: "A multi-user collaborative code editor with room-based sessions, multi-file synchronization, authentication and code execution.",
    stats: [
      ["Sessions", "Room-based"],
      ["Files", "Multi-file sync"],
      ["Auth", "JWT"],
    ],
    tech: ["React", "Node.js", "WebSockets", "Tailwind CSS", "JWT"],
    links: [
      ["Live demo", "https://github.com/"],
      ["Source", "https://github.com/"],
    ],
    url: "projects/collabscript",
  },
  {
    type: "project",
    hue: 292,
    title: "TripMate",
    tag: "Project · Full-stack web",
    summary: "An MVC hotel booking platform with listings, reservations and map-based discovery.",
    long: "An MVC hotel booking platform with discovery, listings, reservation workflows and geolocation-based mapping.",
    stats: [
      ["Pattern", "MVC"],
      ["Maps", "Mapbox"],
      ["Data", "MongoDB"],
    ],
    tech: ["Node.js", "Express", "MongoDB", "Mapbox", "EJS"],
    links: [
      ["Live demo", "https://github.com/"],
      ["Source", "https://github.com/"],
    ],
    url: "projects/tripmate",
  },
  {
    type: "skills",
    tag: "Skills",
    title: "The Toolkit",
    summary: "What I reach for when building software.",
    groups: [
      [
        "Frontend & mobile",
        [
          "React",
          "Next.js",
          "React Native",
          "Expo",
          "Redux Toolkit",
          "Tailwind CSS",
          "ShadCN",
          "HTML/CSS",
        ],
      ],
      [
        "Backend & data",
        [
          "Node.js",
          "Express",
          ".NET Web API",
          "ASP.NET MVC",
          "PostgreSQL",
          "MongoDB",
          "Prisma",
          "REST APIs",
        ],
      ],
      [
        "Languages & architecture",
        [
          "Java",
          "JavaScript",
          "TypeScript",
          "C#",
          "SQL",
          "N-tier",
          "Microservices",
          "CQRS",
          "WebSockets",
          "JWT",
          "RBAC",
          "OOP",
          "DSA",
        ],
      ],
      ["Cloud & tools", ["Azure", "AWS", "Docker", "Git", "GitHub", "Vercel"]],
    ],
  },
  {
    type: "education",
    tag: "Foundation",
    title: "How it started",
    summary: "B.Tech in Computer Science, cloud certifications and a few hackathon podiums.",
    chips: ["B.Tech CSE", "AZ-900", "AWS", "500+ DSA"],
    entries: [
      [
        "2022 — 2026",
        "Dronacharya Group of Institutions",
        "B.Tech in Computer Science and Engineering · Greater Noida, India · CGPA 8.29",
      ],
      [
        "Certifications",
        "Cloud",
        "Microsoft Azure Fundamentals (AZ-900) and AWS Academy Cloud Foundations.",
      ],
      [
        "Achievements",
        "Hackathons and DSA",
        "1st runner-up at CG Infinity Hackathon (2025), 4th position at CG Infinity Hackathon (2026), and 500+ DSA problems solved.",
      ],
    ],
  },
];

export const experiences = journey.filter(
  (j): j is import("./types").ExperienceItem => j.type === "experience"
);
export const projects = journey.filter(
  (j): j is import("./types").ProjectItem => j.type === "project"
);
export const skills = journey.find((j): j is import("./types").SkillsItem => j.type === "skills");
export const education = journey.find(
  (j): j is import("./types").EducationItem => j.type === "education"
);
