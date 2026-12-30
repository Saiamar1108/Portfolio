import { site } from "./config";
import { education } from "./experience";

/**
 * The questions the opening can answer. The answers are written here, not
 * generated, and each one links to the part of the site that backs it up.
 * Same rule as everywhere: only what the owner has confirmed.
 */
export type Source = { label: string; href: string };
export type Answer = {
  id: string;
  question: string;
  /** what a typed question has to mention; the first match in the list wins */
  words: RegExp;
  text: string;
  sources: Source[];
};

const email: Source[] = site.links.email ? [{ label: "Email me", href: `mailto:${site.links.email}` }] : [];

export const opening: Answer = {
  id: "opening",
  question: "What do you do?",
  words: /\bwhat (do|can) you do\b|about (you|yourself)|who are you|introduce/,
  text: site.tagline,
  sources: [{ label: "See my work", href: "/#work" }],
};

export function answers(ratings: { codechef: number; codeforces: number; best: boolean }): Answer[] {
  return [
    {
      id: "resume",
      question: "Can I see your resume?",
      words: /resume|résumé|\bcv\b/,
      text: site.links.resume ? "Yes, it's one PDF." : "It isn't on this page yet, but you can ask me for it.",
      sources: site.links.resume ? [{ label: "Resume (PDF)", href: site.links.resume }] : email,
    },
    {
      id: "hackathon",
      question: "Have you won anything?",
      words: /hackathon|adobe|award|\bwon\b|\bwin\b|prize|finalist|achiev/,
      text: "ShopPilot was a finalist in the Adobe University Hackathon 2026.",
      sources: [{ label: "ShopPilot", href: "/projects/shoppilot" }],
    },
    {
      id: "coding",
      question: "How good are you at coding?",
      words: /rating|codechef|codeforces|leetcode|competitive|contest|dsa|algorithm|good (are you )?at|how good/,
      text: `My CodeChef rating is ${ratings.codechef} and my Codeforces rating is ${ratings.codeforces}${ratings.best ? ", both the highest I've had" : ""}.`,
      sources: [{ label: "Every contest", href: "/#ratings" }],
    },
    {
      id: "ai",
      question: "What have you done with AI?",
      words: /\bai\b|\bllms?\b|\brag\b|machine learning|\bml\b|agent|kestrel|langgraph|faiss/,
      text: "Kestrel finds evidence in 25 documents, then answers with its sources or says it can't.",
      sources: [{ label: "Kestrel", href: "/#kestrel-title" }],
    },
    {
      id: "shoppilot",
      question: "What is ShopPilot?",
      words: /shop|voice|billing|invoice/,
      text: "Billing by voice for small shops. Say the order in English or Hindi, and the bill is ready.",
      sources: [{ label: "ShopPilot", href: "/#shoppilot-title" }],
    },
    {
      id: "connect",
      question: "What is CONNECT?",
      words: /\bconnect\b|grievance|complaint|ticket/,
      text: "A university portal where every complaint gets a number, an owner and a history the student can follow.",
      sources: [{ label: "CONNECT", href: "/#connect-title" }],
    },
    {
      id: "study",
      question: "What are you studying?",
      words: /stud(y|ying|ies)|college|universit|degree|education|b\.?tech|graduat/,
      text: `${education.degree}, at ${education.school} in ${education.location}.`,
      sources: [{ label: "About me", href: "/#about" }],
    },
    {
      id: "skills",
      question: "What do you build with?",
      words: /skill|stack|tech|language|framework|tools?\b|react|next|node|python|typescript|java/,
      text: "TypeScript, React, Next.js, Node.js and Python. Each one is listed beside the project I used it in.",
      sources: [{ label: "What I use, and where", href: "/#about" }],
    },
    {
      id: "contact",
      question: "How do I reach you?",
      words: /contact|reach|e-?mail|hire|hiring|\bjob\b|opportunit|available|talk|message|phone|call|linkedin/,
      text: "Email is best. There's a half-written letter at the end of this page for you to finish.",
      sources: [...email, { label: "Finish the letter", href: "/#contact" }],
    },
    {
      id: "work",
      question: "Where have you worked?",
      words: /work|experience|intern|company|mage|belvo|freelanc|client/,
      text: "I'm a student intern at Mage Data. I've also interned at Belvo and built websites for clients.",
      sources: [{ label: "Experience", href: "/#experience" }],
    },
    {
      id: "built",
      question: "What have you built?",
      words: /buil[dt]|project|made|make|portfolio|app/,
      text: "A shop's billing by voice, a university's complaint system, and an assistant that answers from documents.",
      sources: [
        { label: "ShopPilot", href: "/#shoppilot-title" },
        { label: "CONNECT", href: "/#connect-title" },
        { label: "Kestrel", href: "/#kestrel-title" },
      ],
    },
    {
      id: "place",
      question: "Where are you based?",
      words: /where|based|live|location|city|hyderabad/,
      text: `${site.location}.`,
      sources: [{ label: "About me", href: "/#about" }],
    },
    opening,
  ];
}

/** Kestrel's rule: when there is nothing to back an answer up, say so. */
export function answerTo(question: string, list: Answer[]): Answer {
  const asked = question.trim();
  const found = list.find((a) => a.words.test(asked.toLowerCase()));
  if (found) return { ...found, question: asked };
  const to = site.links.email;
  return {
    id: "none",
    question: asked,
    words: /$^/,
    text: "I haven't written an answer to that one, so I won't guess. You can ask me directly.",
    sources: to ? [{ label: "Email me this question", href: `mailto:${to}?subject=${encodeURIComponent("A question from your site")}&body=${encodeURIComponent(asked)}` }] : [],
  };
}
