export type Experience = {
  org: string;
  orgNote?: string;
  role: string;
  /** null when the dates have not been provided */
  period: string | null;
  current?: boolean;
  summary: string;
  points: string[];
  tags: string[];
};

export const experience: Experience[] = [
  {
    org: "Mage Data",
    orgNote: "formerly Mentis Data",
    role: "Software Developer Student Intern · Product Management & Engineering",
    period: "Nov 2026 — Present",
    current: true,
    summary:
      "Software development and QA engineering work inside the product and engineering team.",
    points: [
      "Working on test case analysis: reviewing, organising and improving structured test suites.",
      "Building automation-oriented workflows in Python, including Playwright-based browser automation.",
    ],
    tags: ["Python", "Playwright", "QA engineering", "Test automation"],
  },
  {
    org: "Belvo",
    role: "Full Stack Developer Intern",
    period: null,
    summary: "Full-stack application development across the frontend, backend and data layer.",
    points: [
      "Built and refined frontend features.",
      "Developed backend functionality and integrated APIs.",
      "Debugged database issues across the application stack.",
    ],
    tags: ["Frontend", "Backend", "API integration", "Databases"],
  },
  {
    org: "Freelance",
    role: "Independent Web Developer",
    period: null,
    summary:
      "Designed and built websites for clients as an independent developer, from first conversation to launch.",
    points: ["Generated ₹1,00,000+ in freelance website development revenue."],
    tags: ["Client work", "Web development"],
  },
];

export const education = {
  degree: "B.Tech, Artificial Intelligence",
  school: "NxtWave Institute of Advanced Technologies",
  affiliation: "Affiliated with Malla Reddy Vishwavidyapeeth",
  location: "Hyderabad, India",
};

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "C++", "JavaScript", "TypeScript", "SQL"] },
  {
    group: "Frontend",
    items: ["React.js", "Next.js", "HTML", "CSS", "Tailwind CSS"],
  },
  { group: "Backend", items: ["Node.js", "Express.js"] },
  { group: "Databases", items: ["MongoDB", "PostgreSQL", "MySQL"] },
  {
    group: "AI & Retrieval",
    items: ["RAG", "FAISS", "HuggingFace Embeddings", "Sentence Transformers"],
  },
  {
    group: "Engineering",
    items: ["Playwright", "Python automation", "Git", "GitHub"],
  },
];
