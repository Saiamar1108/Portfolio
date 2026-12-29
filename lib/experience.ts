export type ClientSite = {
  name: string;
  url: string;
  about: string;
  /** a tall capture of the public page, 1440 wide */
  image: string;
  height: number;
  alt: string;
};

export type Experience = {
  org: string;
  orgNote?: string;
  role: string;
  /** null when the dates have not been provided */
  period: string | null;
  summary: string;
  /** the current role gets the large card, with its work spelled out */
  current?: { title: string; body: string }[];
  /** one amount in rupees worth showing large; shown with a "+" */
  figure?: { value: number; label: string };
  tags?: string[];
  sites?: ClientSite[];
};

export const experience: Experience[] = [
  {
    org: "Mage Data",
    orgNote: "formerly Mentis Data",
    role: "Software Developer Student Intern",
    period: "November 2026 to now",
    summary: "I work on software development and QA engineering in the Product Management & Engineering team.",
    current: [
      {
        title: "Test case analysis",
        body: "Reviewing, organising and improving structured test suites.",
      },
      {
        title: "Automation in Python",
        body: "Building automation workflows, including browser automation with Playwright.",
      },
    ],
    tags: ["Python", "Playwright", "Test automation"],
  },
  {
    org: "Belvo",
    role: "Full Stack Developer Intern",
    period: null,
    summary:
      "I worked on every layer of the application: building frontend features, writing backend code, connecting APIs and tracking down database bugs.",
    tags: ["Frontend", "Backend", "APIs", "Databases"],
  },
  {
    org: "Freelance",
    role: "Independent Web Developer",
    period: null,
    summary: "I design and build websites for clients, from the first conversation to launch.",
    figure: { value: 100000, label: "in revenue from client websites" },
    // The captures leave out the school's photos of children.
    sites: [
      {
        name: "Unicorn Rubbers",
        url: "https://unicorn-rubbers.lovable.app",
        about: "A Hyderabad manufacturer of industrial rubber parts. Buyers can browse the products and ask for a quote.",
        image: "/images/clients/unicorn-rubbers.webp",
        height: 3534,
        alt: "Unicorn Rubbers website: opening page, product range and most-ordered components.",
      },
      {
        name: "Vijaya High School",
        url: "https://vijaya-high-school.lovable.app",
        about: "An English-medium school in Shapur Nagar, Hyderabad. Parents can read about it, then call or message the school.",
        image: "/images/clients/vijaya-high-school.webp",
        height: 2090,
        alt: "Vijaya High School website: about the school, reasons to choose it and academics.",
      },
    ],
  },
];

export const education = {
  degree: "B.Tech in Artificial Intelligence",
  school: "NxtWave Institute of Advanced Technologies",
  affiliation: "Affiliated with Malla Reddy Vishwavidyapeeth",
  location: "Hyderabad, India",
};

/**
 * Skills grouped by where they were used, so each one has evidence next
 * to it. `href` points at the project; the rest are listed without one.
 */
export const skills: { where: string; href?: string; items: string[] }[] = [
  {
    where: "ShopPilot",
    href: "/projects/shoppilot",
    items: ["React", "TypeScript", "JavaScript", "Tailwind CSS", "Node.js", "Express", "MongoDB"],
  },
  {
    where: "CONNECT",
    href: "/projects/connect",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "SQL", "Supabase"],
  },
  {
    where: "Kestrel",
    href: "/projects/kestrel",
    items: ["Python", "RAG", "LangGraph", "FAISS", "Sentence Transformers", "Hugging Face embeddings", "LangSmith"],
  },
  { where: "Mage Data", items: ["Python", "Playwright", "Test automation"] },
  {
    where: "Also",
    items: ["C++", "MySQL", "HTML", "CSS", "Git", "GitHub"],
  },
];
