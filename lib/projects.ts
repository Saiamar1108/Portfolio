/**
 * Project content. Every statement here is drawn from the project's own
 * source code and documentation. Keep it that way: no invented metrics.
 */

export type DiagramNode = { title: string; detail?: string };
export type DiagramStage = { label: string; nodes: DiagramNode[] };

export type Screenshot = { src: string; alt: string; width: number; height: number };
/** A part of a screen, in percent of its width and height. */
export type Area = { x: number; y: number; w: number; h: number };
/** `lift` lists the parts of the screen that rise towards the viewer. */
export type TourStop = { title: string; body: string; screen: Screenshot; lift: Area[] };

export type Project = {
  slug: string;
  index: string;
  name: string;
  title: string;
  kind: string;
  summary: string;
  /** one sentence for the home page */
  short: string;
  /** the home page scroll story; each step matches one beat of its scene */
  steps: { title: string; body: string }[];
  highlight?: string;
  stack: string[];
  links: { live: string | null; repo: string | null };
  /** Real product screens, showing demo data only. */
  screenshot?: Screenshot;
  /** what the screens show, when it is not demo data */
  caption?: string;
  /** the two screens standing behind the main one on the case study's stage */
  behind?: [Screenshot, Screenshot];
  /** the guided tour: a camera moves over real screens, one stop per point */
  tour?: TourStop[];
  problem: string[];
  built: string[];
  architecture: { caption: string; stages: DiagramStage[]; note?: string };
  decisions: { title: string; body: string }[];
  features: string[];
  limitations: string[];
};

// Demo data only: a sample shop, and made-up students and staff.
const shopOverview: Screenshot = {
  src: "/images/projects/shoppilot-home.webp",
  alt: "ShopPilot overview for a demo shop: revenue collected, amount to collect, total revenue, profit, 265 orders, 99 active customers and 3 low stock items.",
  width: 2880,
  height: 1800,
};
const shopVoice: Screenshot = {
  src: "/images/projects/shoppilot-voice.webp",
  alt: "ShopPilot billing page after a spoken bill. It heard “Meera Reddy bought 3 tata iodized salt and 2 fortune sunflower oil and 1 amul butter”, chose the customer and filled in an invoice for ₹744.",
  width: 2880,
  height: 1800,
};
const shopInventory: Screenshot = {
  src: "/images/projects/shoppilot-stock.webp",
  alt: "ShopPilot inventory page: 55 products, a warning that 3 are running low, and a table with stock, cost price and selling price.",
  width: 2880,
  height: 1800,
};
const shopAssistant: Screenshot = {
  src: "/images/projects/shoppilot-assistant.webp",
  alt: "ShopPilot assistant: asked which products to reorder, it answers that 3 items are low and that Tata Iodized Salt is the most urgent with 9 units left.",
  width: 2880,
  height: 1800,
};
const connectStudent: Screenshot = {
  src: "/images/projects/connect-student.webp",
  alt: "CONNECT student dashboard: a greeting, ticket counts, and a card showing the hostel Wi-Fi ticket is with the student's coach.",
  width: 2880,
  height: 1800,
};
const connectConversation: Screenshot = {
  src: "/images/projects/connect-conversation.webp",
  alt: "CONNECT ticket page: a student and a Success Coach discuss a timetable clash, beside the status controls and the status history.",
  width: 2880,
  height: 1800,
};
const connectEscalations: Screenshot = {
  src: "/images/projects/connect-escalations.webp",
  alt: "CONNECT dashboard for a Head of Department: two escalations need a decision, with buttons to resolve, send back or escalate each one.",
  width: 2880,
  height: 1800,
};
const connectWeekly: Screenshot = {
  src: "/images/projects/connect-weekly.webp",
  alt: "CONNECT overview for the Vice Chancellor: a weekly check-up with new and cleared grievances, the most raised topic and the oldest open ticket.",
  width: 2880,
  height: 1800,
};

// Kestrel's own two interfaces, answering from its document set.
const kestrelAnswer: Screenshot = {
  src: "/images/projects/kestrel-answer.webp",
  alt: "Kestrel answering how long the Starter plan keeps events: 30 days, with two sources named, the verdict “supported” and the five passages it read.",
  width: 2880,
  height: 1800,
};
const kestrelNoEvidence: Screenshot = {
  src: "/images/projects/kestrel-no-evidence.webp",
  alt: "Kestrel asked for a biryani recipe. It answers that its documents do not contain sufficient evidence, with the verdict “insufficient evidence”.",
  width: 2880,
  height: 1800,
};
const kestrelFollowUp: Screenshot = {
  src: "/images/projects/kestrel-follow-up.webp",
  alt: "Kestrel asked “Which one has an offline queue?” after a question about SDKs. It answers that the Android SDK does, and names its source.",
  width: 2880,
  height: 1800,
};
const kestrelScores: Screenshot = {
  src: "/images/projects/kestrel-scores.webp",
  alt: "Kestrel's Gradio screen: an answer about delayed alerts, its citations, the verdict and the five passages with their scores.",
  width: 2880,
  height: 1800,
};

export const projects: Project[] = [
  {
    slug: "shoppilot",
    index: "01",
    name: "ShopPilot",
    title: "AI-Powered Retail Management Platform",
    kind: "Full-stack product",
    summary:
      "A shop's billing done by voice: say the customer, the items and the quantities, then “generate invoice” and “send invoice”. Around it sit inventory, purchase orders, suppliers, customers and an assistant that answers from the shop's own data.",
    short: "Billing by voice for small shops. Say who bought what, and the invoice is done.",
    steps: [
      { title: "Say who bought what", body: "One sentence fills in the customer, the items and how many." },
      { title: "“Generate invoice”", body: "The bill is made, and the stock drops with it." },
      { title: "“Send invoice”", body: "WhatsApp opens with the message written." },
      { title: "Then ask about the shop", body: "The assistant answers from the shop's records." },
    ],
    highlight: "Finalist, Adobe University Hackathon 2026",
    stack: [
      "React 19",
      "TypeScript",
      "TanStack Start",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "MongoDB",
      "Mongoose",
      "JWT",
      "Recharts",
      "jsPDF",
    ],
    links: { live: "https://shop-pilot-core.vercel.app/", repo: null },
    screenshot: shopOverview,
    behind: [shopVoice, shopAssistant],
    tour: [
      {
        title: "One spoken sentence, one finished bill",
        body: "“Meera Reddy bought 3 tata iodized salt and 2 fortune sunflower oil and 1 amul butter.” It finds the customer, the products and the prices. “Generate invoice” and “send invoice” do the rest.",
        screen: shopVoice,
        lift: [{ x: 22.8, y: 29, w: 42, h: 11.5 }, { x: 68.1, y: 18.3, w: 29.7, h: 57.8 }],
      },
      {
        title: "Trouble shows up first",
        body: "Low, out of stock and expiring items are counted at the top, and a warning appears before the shelf is empty.",
        screen: shopInventory,
        lift: [{ x: 36.7, y: 18.3, w: 14.4, h: 29.5 }, { x: 21.1, y: 50.5, w: 76.7, h: 6.1 }],
      },
      {
        title: "Every product knows what it earns",
        body: "Cost price sits next to selling price, so profit comes from real numbers instead of a guess.",
        screen: shopInventory,
        lift: [{ x: 62.3, y: 67.8, w: 25, h: 31.5 }],
      },
      {
        title: "Ask it like you would ask a person",
        body: "The assistant reads the shop's own stock and payments, then says what to reorder and who still has to pay.",
        screen: shopAssistant,
        lift: [{ x: 22, y: 35, w: 54.7, h: 23.5 }],
      },
    ],
    problem: [
      "Many small retailers in India still run billing, stock and customer credit on paper or in disconnected tools. They find out about low stock when a shelf is empty and about overdue payments when they go through a notebook.",
      "ShopPilot puts those day-to-day operations in one place and makes the data usable: a shopkeeper should be able to ask a question about their business and get an answer that comes from their own records.",
    ],
    built: [
      "A React and TanStack Start frontend with dedicated workspaces for the dashboard, billing, invoices, inventory, purchase orders, suppliers, customers, analytics and settings.",
      "An Express and MongoDB backend organised into routes, controllers, services and models: products, invoices, purchase orders, suppliers, customers, shops, users, notifications and settings.",
      "Voice billing: a parser that turns one spoken sentence into a customer, products and quantities, and understands commands such as “generate invoice”, “send invoice”, “mark paid” and “next customer”.",
      "An assistant that first classifies what the user is asking, then answers from the shop's analytics, with an LLM (Groq or an OpenAI-compatible provider) used for language rather than as the source of numbers.",
    ],
    architecture: {
      caption: "Request path from the browser to the data layer",
      stages: [
        {
          label: "Client",
          nodes: [
            { title: "React 19 + TanStack Start", detail: "File-based routes per workspace" },
            { title: "Voice input", detail: "Browser speech recognition" },
            { title: "PDF + share", detail: "jsPDF invoices, WhatsApp share links" },
          ],
        },
        {
          label: "API",
          nodes: [
            { title: "Express", detail: "13 route groups" },
            { title: "Auth", detail: "JWT access + refresh tokens, audit log" },
            { title: "Hardening", detail: "Rate limiting, input sanitisation" },
          ],
        },
        {
          label: "Services",
          nodes: [
            { title: "Billing + invoices", detail: "Reminders, financial summary" },
            { title: "Inventory intelligence", detail: "Low-stock signals, purchase orders" },
            { title: "Assistant", detail: "Intent detection → analytics → LLM" },
          ],
        },
        {
          label: "Data",
          nodes: [{ title: "MongoDB", detail: "Mongoose models for shop, stock, sales and people" }],
        },
      ],
    },
    decisions: [
      {
        title: "Only add what the voice parser is sure of",
        body: "Speech is messy, so every product heard gets a score for how well it matches the shop's list. A clear match goes on the bill, a likely one is offered as a choice, and anything weaker is asked about instead of guessed.",
      },
      {
        title: "Ground the assistant in the shop's own data",
        body: "Questions go through intent detection first and are answered from computed analytics. The language model phrases the answer; it is not trusted to produce figures on its own.",
      },
      {
        title: "Provider-agnostic LLM configuration",
        body: "The assistant resolves its provider from environment configuration (Groq, or an OpenAI-compatible endpoint), so the model can change without touching application code.",
      },
      {
        title: "Use what shopkeepers already use",
        body: "Invoices and purchase orders are shared through WhatsApp links rather than a paid messaging integration, which keeps the product free to run for a small shop.",
      },
      {
        title: "Treat auth as a product feature",
        body: "Refresh tokens, an authentication audit log, rate limiting and request sanitisation were built in from the start, because the app holds a business's financial records.",
      },
    ],
    features: [
      "Billing by voice: customer, items and quantities in one sentence",
      "Voice commands to generate, send, download and mark invoices paid",
      "PDF invoices, shared through WhatsApp",
      "Inventory tracking with low-stock signals",
      "Purchase orders and supplier management",
      "Customer records and pending-payment tracking",
      "Sales analytics dashboards",
      "AI assistant that also takes questions by voice",
      "Notifications and invoice reminders",
      "Onboarding with a demo workspace",
    ],
    limitations: [
      "No UPI payment integration yet.",
      "No GST report generation yet.",
      "Built for a single store; multi-store support is future work.",
      "Demand forecasting is planned, not implemented.",
    ],
  },
  {
    slug: "connect",
    index: "02",
    name: "CONNECT",
    title: "University Grievance Portal",
    kind: "Full-stack product",
    summary:
      "A portal where students raise grievances, get a ticket number and follow progress, while Success Coaches, HODs and the Vice Chancellor each work from their own dashboard. Who can see and change what is enforced in the database.",
    short: "A grievance portal where every complaint gets a number, an owner and a history students can follow.",
    steps: [
      { title: "A student raises a grievance", body: "It gets a ticket number straight away." },
      { title: "It lands with a Success Coach", body: "The one in their section with the fewest open tickets." },
      { title: "The coach passes it up", body: "To the HOD first, and to the Vice Chancellor after that." },
      { title: "The student sees it resolved", body: "Every change is saved with who made it and when." },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Motion",
      "Recharts",
    ],
    links: { live: "https://connect-mrvtc.vercel.app/", repo: "https://github.com/Saiamar1108/connect" },
    screenshot: connectEscalations,
    behind: [connectConversation, connectStudent],
    tour: [
      {
        title: "A student always knows where it stands",
        body: "The ticket card shows whether it was received, who has it now and what comes next, without having to ask anyone.",
        screen: connectStudent,
        lift: [{ x: 21.1, y: 69, w: 37.2, h: 26.4 }],
      },
      {
        title: "The conversation stays with the ticket",
        body: "Students and staff talk in one place, so whoever picks it up next can read everything that was said.",
        screen: connectConversation,
        lift: [{ x: 21.9, y: 36, w: 37.6, h: 38.6 }],
      },
      {
        title: "Decide without opening anything",
        body: "Each escalated ticket says who passed it up and why. The Head of Department can resolve it, send it back or take it higher.",
        screen: connectEscalations,
        lift: [{ x: 21.1, y: 50.8, w: 37.2, h: 27.1 }, { x: 59.4, y: 50.8, w: 37.2, h: 27.1 }],
      },
      {
        title: "The whole university in one check-up",
        body: "The Vice Chancellor sees what came in this week, what was cleared, the most common problem and the ticket that has waited longest.",
        screen: connectWeekly,
        lift: [{ x: 21.1, y: 4.4, w: 75.6, h: 44.2 }],
      },
    ],
    problem: [
      "A student with a complaint needs to know three things: that it was received, who has it, and what happened next.",
      "CONNECT gives every grievance a ticket number, an owner and a recorded history, and gives staff a clear path for passing it up when they can't resolve it themselves.",
    ],
    built: [
      "A Next.js App Router frontend with a landing page, public ticket tracking, student and staff sign-in, and a separate dashboard for each of the four roles.",
      "A PostgreSQL schema on Supabase that generates ticket numbers, assigns each new grievance to the Success Coach in the student's section with the fewest open tickets, and records every status change.",
      "An access model built on Row Level Security, with a database test suite of 82 checks covering role injection, cross-student access, escalation, storage and ticket limits.",
    ],
    architecture: {
      caption: "Request path from the browser to the database",
      stages: [
        {
          label: "Client",
          nodes: [
            { title: "Next.js 16 + React 19", detail: "Landing, tracking, role dashboards" },
            { title: "Charts", detail: "Recharts views for the Vice Chancellor" },
          ],
        },
        {
          label: "Server",
          nodes: [
            { title: "Route protection", detail: "Session refresh, signed-out redirects" },
            { title: "Server actions", detail: "Session and role checked again" },
          ],
        },
        {
          label: "Rules",
          nodes: [
            { title: "Row Level Security", detail: "Policies on every table" },
            { title: "Staff functions", detail: "Status, escalation, assignment" },
            { title: "Triggers", detail: "Ticket numbers, auto-assignment, limits" },
          ],
        },
        {
          label: "Data",
          nodes: [
            { title: "Supabase Postgres", detail: "Profiles, grievances, messages, history" },
            { title: "Private storage", detail: "Attachments through expiring links" },
          ],
        },
      ],
    },
    decisions: [
      {
        title: "Put the rules in the database",
        body: "Every request runs as the signed-in user under Row Level Security. A student who calls the API directly still can't read someone else's grievance or change a status.",
      },
      {
        title: "Change status in one place only",
        body: "Status changes, escalations and assignments go through database functions that check the caller's role and write the history entry in the same transaction, so the timeline can't drift from the ticket.",
      },
      {
        title: "Never trust a role from the browser",
        body: "Public registration always creates a student. Staff accounts are created by an administrator with a local script, and users can't edit their own role or section.",
      },
      {
        title: "Track in public, reveal little",
        body: "Anyone with a ticket number and its registered email can check progress without signing in, but they see only its status, category and section, never what the student wrote.",
      },
    ],
    features: [
      "Unique ticket numbers and a status timeline",
      "Automatic assignment to the least-loaded Success Coach",
      "Escalation from Success Coach to HOD to Vice Chancellor",
      "Conversation between students and staff on each ticket",
      "Private file attachments",
      "Public ticket tracking",
      "University-wide overview with charts for the Vice Chancellor",
      "Per-student ticket limits to prevent spam",
    ],
    limitations: [
      "Staff accounts are created from a script; there is no admin screen.",
      "Sections are set up in the database schema rather than in the app.",
      "Each ticket allows one optional attachment.",
    ],
  },
  {
    slug: "kestrel",
    index: "03",
    name: "Kestrel",
    title: "Multi-Agent Research Assistant",
    kind: "AI system",
    summary:
      "An assistant that answers questions from a fixed set of 25 documents and shows where each answer came from. Four agents plan, search, check the evidence and write, and when the documents don't hold the answer it says so.",
    short: "Ask 25 documents a question. It answers with its sources, or says it can't.",
    steps: [
      { title: "You ask in plain words", body: "The planner reads the question, and whether it follows on from the last one." },
      { title: "It finds the evidence", body: "The nearest 25 passages out of 154, then the best five." },
      { title: "It checks before it answers", body: "Supported, partly supported, conflicting or not enough." },
      { title: "It answers with its source", body: "Each claim names the passage it came from." },
    ],
    stack: [
      "Python",
      "LangGraph",
      "LangSmith",
      "FAISS",
      "Sentence Transformers",
      "Groq",
      "Streamlit",
      "Gradio",
    ],
    links: { live: null, repo: "https://github.com/Saiamar1108/kestrel-multi-agent" },
    screenshot: kestrelAnswer,
    caption: "The real app, answering from its documents",
    behind: [kestrelNoEvidence, kestrelScores],
    tour: [
      {
        title: "An answer you can check",
        body: "Thirty days, and the two passages that say so. Anyone can open the source instead of taking the assistant's word for it.",
        screen: kestrelAnswer,
        lift: [{ x: 20.7, y: 37.4, w: 58.7, h: 20.5 }],
      },
      {
        title: "It remembers what you were asking",
        body: "“Which one has an offline queue?” makes no sense alone. The planner sees it follows a question about SDKs and searches for both together.",
        screen: kestrelFollowUp,
        lift: [{ x: 20.7, y: 23.4, w: 58.7, h: 21 }],
      },
      {
        title: "It knows when to stop",
        body: "Ask for a biryani recipe and nothing in the documents comes close, so it says there isn't enough evidence and the language model is never called.",
        screen: kestrelNoEvidence,
        lift: [{ x: 20.7, y: 42.3, w: 58.7, h: 17.6 }],
      },
      {
        title: "Every choice is on show",
        body: "The second interface lists the five passages it read with their scores, so a wrong answer can be traced to the search or to the writing.",
        screen: kestrelScores,
        lift: [{ x: 9, y: 69, w: 72, h: 25 }],
      },
    ],
    problem: [
      "A language model will answer almost anything, including questions it has no facts for. When the answers live in a company's own documents, a confident guess is worse than no answer.",
      "Kestrel only answers from passages it has found and checked, names them, and has a clear way of saying that the documents don't cover something.",
    ],
    built: [
      "A LangGraph pipeline of four agents that pass one shared state along: Planner, Retriever, Verifier and Synthesizer.",
      "A local search over 154 passages from 25 documents: sentence-transformer embeddings in a FAISS index, then a second ranking by shared words, names and titles.",
      "Two interfaces, in Streamlit and Gradio, that show the verdict and the passages beside each answer and carry the conversation into follow-up questions.",
      "An evaluation set of 18 questions, covering single facts, several facts, conflicts, follow-ups and questions the documents can't answer.",
    ],
    architecture: {
      caption: "A question's path from the reader to a cited answer",
      stages: [
        {
          label: "Ask",
          nodes: [
            { title: "Streamlit and Gradio", detail: "Chat with conversation history" },
            { title: "Planner", detail: "Question type, follow-ups" },
          ],
        },
        {
          label: "Search",
          nodes: [
            { title: "MiniLM embeddings", detail: "Computed on the machine" },
            { title: "FAISS", detail: "25 nearest of 154 passages" },
            { title: "Re-ranking", detail: "Words, names and titles; keeps 5" },
          ],
        },
        {
          label: "Check",
          nodes: [{ title: "Verifier", detail: "Four verdicts, newer sources preferred" }],
        },
        {
          label: "Write",
          nodes: [
            { title: "Synthesizer", detail: "Language model on Groq, evidence only" },
            { title: "Citations", detail: "Rewritten to one exact format" },
          ],
        },
      ],
    },
    decisions: [
      {
        title: "Fix the search, not the question",
        body: "Asked how long the Starter plan keeps events, the first version missed the pricing page. Adding document titles to the index and re-ranking 25 candidates brought it into the top five, with nothing written specially for that question.",
      },
      {
        title: "Use a language model only for writing",
        body: "Planning, searching and checking are plain code, so they are quick and give the same result every time. Only the last step calls a model, and it sees nothing but the evidence.",
      },
      {
        title: "Two chances to say no",
        body: "The verifier stops a question when the best passage scores too low. If weak evidence gets past it, the writer is still told to say the documents don't have the answer.",
      },
      {
        title: "Keep both sides of a disagreement",
        body: "When two documents contradict each other, both claims are kept with their dates and versions, so the answer can say which one is newer.",
      },
    ],
    features: [
      "Answers with inline citations",
      "Follow-up questions that use the conversation",
      "Four evidence verdicts, including “not enough”",
      "Search that runs locally, with no embedding service",
      "Falls back to quoting the evidence if the model is unavailable",
      "Each agent's step can be traced in LangSmith",
    ],
    limitations: [
      "On its own 18-question test it scores 0.88 out of 1 for correct answers and 0.74 for finding the right passages. One question, on how an event travels through the whole product, it still can't answer.",
      "The verifier compares scores and wording, so it can pass weak evidence and miss a conflict phrased differently.",
      "The documents are a fixed set; there is no way to upload others.",
    ],
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
