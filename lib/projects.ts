/**
 * Project content. Every statement here is drawn from the project's own
 * source code and documentation. Keep it that way: no invented metrics.
 */

export type DiagramNode = { title: string; detail?: string };
export type DiagramStage = { label: string; nodes: DiagramNode[] };

export type Project = {
  slug: string;
  index: string;
  name: string;
  title: string;
  kind: string;
  summary: string;
  highlight?: string;
  stack: string[];
  links: { live: string | null; repo: string | null };
  /** Real product screenshot. When absent, the architecture schematic is shown. */
  screenshot?: { src: string; alt: string; width: number; height: number; caption: string };
  problem: string[];
  built: string[];
  architecture: { caption: string; stages: DiagramStage[]; note?: string };
  decisions: { title: string; body: string }[];
  features: string[];
  limitations: string[];
};

export const projects: Project[] = [
  {
    slug: "shoppilot",
    index: "01",
    name: "ShopPilot",
    title: "AI-Powered Retail Management Platform",
    kind: "Full-stack product",
    summary:
      "A retail operating system for small and medium-sized shops: billing and invoicing, inventory, purchase orders, suppliers and customers, with an assistant that answers questions from the shop's own data, including by voice.",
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
    screenshot: {
      src: "/images/projects/shoppilot-landing.webp",
      alt: "ShopPilot AI landing page: headline 'Run billing, inventory, and analytics from one reliable dashboard', Start free and Book demo buttons, and a preview of the dashboard with a sales overview and business trend chart.",
      width: 2000,
      height: 1250,
      caption: "Landing page, live at shop-pilot-core.vercel.app",
    },
    problem: [
      "Many small retailers in India still run billing, stock and customer credit on paper or in disconnected tools. They find out about low stock when a shelf is empty and about overdue payments when they go through a notebook.",
      "ShopPilot puts those day-to-day operations in one place and makes the data usable: a shopkeeper should be able to ask a question about their business and get an answer that comes from their own records.",
    ],
    built: [
      "A React and TanStack Start frontend with dedicated workspaces for the dashboard, billing, invoices, inventory, purchase orders, suppliers, customers, analytics and settings.",
      "An Express and MongoDB backend organised into routes, controllers, services and models: products, invoices, purchase orders, suppliers, customers, shops, users, notifications and settings.",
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
      "Billing with PDF invoice generation",
      "Inventory tracking with low-stock signals",
      "Purchase orders and supplier management",
      "Customer records and pending-payment tracking",
      "Sales analytics dashboards",
      "AI assistant with voice input",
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
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
