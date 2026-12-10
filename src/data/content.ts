import type {
  EducationItem,
  ExperienceItem,
  JourneyItem,
  ProjectItem,
  SiteConfig,
  SkillsItem,
} from "./types";

/**
 * Single source of truth for every fact on the site (taken from the resume).
 * Edit here; components, terminal commands, footer and metadata all read from it.
 */
export const site: SiteConfig = {
  name: "Nitin Pandey",
  role: "Software Development Engineer",
  city: "Noida, India",
  email: "nitinpandey.dev@gmail.com",
  phone: "+91 9971457889",
  summary:
    "Software Development Engineer with hands-on professional experience building and shipping production-grade web and mobile applications. Full-stack development, scalable system architecture, microservices and cross-platform mobile. Comfortable across the full SDLC in Agile teams. Microsoft Azure (AZ-900) and AWS Cloud Foundations certified.",
  resumePath: "/resume.pdf",
  links: [
    // TODO: replace these placeholder URLs with the real profiles (see README).
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "Website", href: "https://example.com/" },
  ],
};

export const journey: JourneyItem[] = [
  {
    type: "experience",
    now: true,
    tag: "Experience · Now",
    title: "Software Development Engineer",
    company: "CG Infinity",
    period: "6 Oct 2026 — Present",
    place: "Noida, India · Full time",
    summary: "Production-grade mobile app with React Native, Expo and Redux Toolkit.",
    points: [
      "Contributed to a production-grade mobile app with React Native, Expo and Redux Toolkit, implementing core physician-workflow modules.",
      "Integrated REST APIs, state management, file upload/download, form validation and push notifications for a complete end-to-end mobile experience.",
    ],
    tech: ["React Native", "Expo", "Redux Toolkit", "REST APIs"],
  },
  {
    type: "experience",
    tag: "Experience",
    title: "Software Development Engineer (Intern)",
    company: "CG Infinity",
    period: "6 Oct 2025 — 5 Oct 2026",
    place: "Noida, India",
    summary:
      "Migrated an internal HRMS to a 6-layer .NET N-tier architecture and built CQRS microservices logic.",
    points: [
      "Architected the migration of the internal HRMS from single-tier to a 6-layer N-tier .NET architecture (API, Domain, Application, Infrastructure, Background Jobs, Testing), improving critical API response times.",
      "Refactored the Leave Management System, removing redundant business logic and restructuring data access.",
      "Implemented microservices business logic for a Metals Storage and Trading Platform (ASP.NET MVC) using the Mediator pattern (CQRS) for inventory and trading workflows.",
    ],
    tech: [".NET", "ASP.NET MVC", "CQRS", "N-tier"],
  },
  {
    type: "project",
    hue: 262,
    title: "RecruitBit",
    tag: "Project · AI Hiring Platform · Live, 2026",
    summary:
      "AI hiring platform with real-time audio transcription at 90% accuracy for automated candidate evaluation.",
    long: "AI hiring platform with real-time audio transcription at 90% accuracy for automated candidate evaluation. Multi-role workflows with JWT auth and RBAC. Audio and screen recording, plus an analytics dashboard.",
    stats: [
      ["Transcription", "90% accuracy"],
      ["Access", "JWT + RBAC"],
      ["Capture", "Audio & screen"],
    ],
    tech: ["Next.js", "TypeScript", "OpenAI API", "PostgreSQL", "Prisma ORM", "WebSockets"],
    links: [
      ["Live demo", "https://recrubit.vercel.app/"],
      ["Source", "https://github.com/Nitinxtech/Major-Project-Final-yr"],
    ],
    url: "projects/recruitbit",
  },
  {
    type: "project",
    hue: 200,
    title: "CollabScript",
    tag: "Project · Collaborative Code Editor · Live, 2025",
    summary: "Real-time multi-user editing and code execution in isolated room-based sessions.",
    long: "Real-time multi-user editing and code execution in isolated room-based sessions. JWT auth, room lifecycle and REST endpoints. Deployed on Vercel.",
    stats: [
      ["Sessions", "Room-based"],
      ["Auth", "JWT"],
      ["Deployed", "Vercel"],
    ],
    tech: ["React.js", "Node.js", "WebSockets", "Tailwind CSS", "JWT"],
    links: [
      ["Live demo", "https://collabscript-project-hackathon-lkq6.vercel.app/"],
      ["Source", "https://github.com/Nitinxtech/CollabScript"],
    ],
    url: "projects/collabscript",
  },
  {
    type: "project",
    hue: 292,
    title: "FinMate",
    tag: "Project · Personal Finance AI · 2026",
    summary:
      "Personal finance AI app with Supabase auth, a save-and-resume onboarding wizard and per-user data isolation.",
    long: "Personal finance AI app built on Next.js and Supabase. Auth with protected dashboard routes, a multi-step onboarding wizard with save and resume, profile editing, and PostgreSQL row-level security for per-user data isolation. Gemini powers the AI features, server-side only.",
    stats: [
      ["Auth", "Supabase"],
      ["Isolation", "Row-level security"],
      ["Onboarding", "Save & resume"],
    ],
    tech: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "Zod", "Vitest", "Gemini"],
    links: [["Source", "https://github.com/Nitinxtech/FinMate"]],
    url: "projects/finmate",
  },
  {
    type: "skills",
    tag: "Skills",
    title: "My Skills",
    summary: "What I reach for when building software.",
    groups: [
      ["Languages", ["Java", "JavaScript", "TypeScript", "C#", "SQL"]],
      [
        "Frontend",
        ["React.js", "React Native", "Next.js", "Expo", "Tailwind CSS", "ShadCN", "HTML/CSS"],
      ],
      ["Backend", ["Node.js", "Express.js", "ASP.NET MVC", ".NET Web API"]],
      ["Databases & ORM", ["PostgreSQL", "MongoDB", "Prisma ORM"]],
      [
        "Cloud & DevOps",
        ["Microsoft Azure (AZ-900)", "AWS Cloud Foundations", "Docker", "Git", "GitHub"],
      ],
      [
        "Concepts",
        [
          "N-Tier Architecture",
          "Microservices",
          "CQRS",
          "WebSockets",
          "JWT",
          "RBAC",
          "Redux Toolkit",
          "OOP",
          "DSA",
        ],
      ],
    ],
  },
  {
    type: "education",
    tag: "Foundation",
    title: "Education & Achievements",
    summary: "B.Tech in Computer Science, cloud certifications and hackathon podiums.",
    chips: ["B.Tech CSE", "AZ-900", "AWS Cloud Foundations", "500+ DSA"],
    entries: [
      [
        "Oct 2022 — May 2026",
        "Dronacharya Group of Institutions",
        "B.Tech in Computer Science Engineering · Greater Noida · CGPA 8.29",
      ],
      [
        "April 2020 — March 2021",
        "David Model Senior Secondary School",
        "Class XII · Delhi · 93.6%",
      ],
      [
        "Certifications",
        "Cloud",
        "Microsoft Azure Fundamentals (AZ-900); AWS Academy Cloud Foundations.",
      ],
      [
        "Achievements",
        "Hackathons and DSA",
        "1st Runner-Up, CG Infinity Hackathon (2025); 4th Position, CG Infinity Hackathon (2026); 500+ DSA problems solved (350+ on LeetCode).",
      ],
    ],
  },
  {
    type: "resume",
    title: "My Resume",
  },
];

export const experiences = journey.filter((j): j is ExperienceItem => j.type === "experience");
export const projects = journey.filter((j): j is ProjectItem => j.type === "project");
export const skills = journey.find((j): j is SkillsItem => j.type === "skills");
export const education = journey.find((j): j is EducationItem => j.type === "education");
