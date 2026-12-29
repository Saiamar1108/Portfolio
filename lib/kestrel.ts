/**
 * Kestrel, recorded: five questions put to the real pipeline, with what each
 * agent did. `near` is the 25 closest passages, `best` the five kept, and
 * `first` the five the first version of the search kept (no titles, no
 * re-ranking). `at` is the question's place among them: the
 * weighted middle of its best five, or its own t-SNE place when nothing is near.
 * public/data/kestrel-passages.json holds [id, title, text, place], the real
 * embeddings laid out in three dimensions with t-SNE. The language model
 * was openai/gpt-oss-120b on Groq. Nothing here is written by hand but `note`.
 */
export type Run = {
  question: string;
  kind: string;
  verdict: string;
  answer: string;
  cites: string[];
  near: string[];
  best: string[];
  first: string[];
  at: number[];
  note: string;
};

export const runs: Run[] = [
  {
    "question": "How many days of queryable event retention does the Starter plan include?",
    "kind": "explanation",
    "verdict": "supported",
    "answer": "The Starter plan offers 30 days of queryable event retention.",
    "cites": [
      "policy-data-retention:1",
      "pricing-plans:0"
    ],
    "near": [
      "policy-data-retention:0",
      "policy-data-retention:1",
      "spec-trails:3",
      "policy-data-retention:2",
      "policy-data-retention:5",
      "pricing-billing-faq:2",
      "policy-data-retention:4",
      "onboarding-guide:6",
      "pricing-plans:0",
      "spec-funnels-cohorts:5",
      "spec-ingest-api:4",
      "policy-security-compliance:2",
      "spec-ingest-api:3",
      "policy-data-retention:3",
      "rn-3-5:2",
      "pricing-billing-faq:1",
      "pricing-plans:4",
      "pricing-plans:1",
      "product-faq:0",
      "pricing-plans:2",
      "pricing-plans:3",
      "rn-3-6:2",
      "product-faq:3",
      "onboarding-guide:5",
      "rn-3-6:5"
    ],
    "best": [
      "policy-data-retention:0",
      "policy-data-retention:1",
      "pricing-billing-faq:2",
      "pricing-plans:0",
      "spec-ingest-api:4"
    ],
    "first": [
      "policy-data-retention:0",
      "policy-data-retention:1",
      "pricing-billing-faq:2",
      "policy-data-retention:2",
      "spec-trails:3"
    ],
    "at": [
      0.463,
      0.303,
      -0.11
    ],
    "note": "The first version of this search missed the pricing page. Switch back to it below and watch it go."
  },
  {
    "question": "Did the 2026 Beacon delay incident lose alerts, or were alerts delivered late?",
    "kind": "general",
    "verdict": "supported",
    "answer": "The 2026 Beacon delay incident did not lose any alerts; all alerts that should have fired were delivered late, with delays up to 47 minutes.",
    "cites": [
      "pm-inc-2026-02:0",
      "rn-4-1:3"
    ],
    "near": [
      "pm-inc-2026-02:0",
      "spec-beacons:1",
      "rn-4-1:3",
      "pm-inc-2026-02:3",
      "pm-inc-2026-02:4",
      "spec-beacons:3",
      "pm-inc-2026-02:1",
      "spec-beacons:2",
      "spec-beacons:0",
      "spec-beacons:5",
      "pm-inc-2026-02:2",
      "pm-inc-2026-02:5",
      "spec-beacons:4",
      "product-faq:4",
      "eng-ingest-architecture:3",
      "rn-3-6:4",
      "onboarding-guide:3",
      "pm-inc-2025-07:0",
      "rn-4-0:4",
      "rn-3-4:2",
      "rn-4-0:1",
      "rn-4-1:1",
      "product-faq:5",
      "policy-security-compliance:5",
      "onboarding-guide:4"
    ],
    "best": [
      "pm-inc-2026-02:0",
      "pm-inc-2026-02:4",
      "spec-beacons:1",
      "rn-4-1:3",
      "pm-inc-2026-02:1"
    ],
    "first": [
      "pm-inc-2026-02:0",
      "rn-4-1:3",
      "spec-beacons:1",
      "pm-inc-2026-02:1",
      "spec-beacons:3"
    ],
    "at": [
      -0.707,
      0.248,
      0.092
    ],
    "note": ""
  },
  {
    "question": "What is the current Starter ingest rate limit, and what did the older release note say?",
    "kind": "multi_hop",
    "verdict": "supported",
    "answer": "The Starter plan now allows 350 ingest requests per second per project. The earlier 3.5 release notes recorded that the Starter ingest limit had been increased from 200 to 350 requests per second per project.",
    "cites": [
      "spec-ingest-api:3",
      "rn-3-5:0"
    ],
    "near": [
      "rn-3-5:0",
      "rn-4-0:0",
      "pricing-plans:0",
      "pm-inc-2025-07:1",
      "pm-inc-2025-07:2",
      "spec-ingest-api:3",
      "rn-3-6:0",
      "eng-ingest-architecture:0",
      "pm-inc-2025-07:5",
      "spec-ingest-api:6",
      "pm-inc-2025-07:3",
      "rn-3-5:4",
      "rn-3-5:1",
      "pricing-billing-faq:0",
      "pricing-plans:3",
      "rn-3-4:3",
      "rn-3-6:3",
      "pricing-billing-faq:1",
      "product-faq:0",
      "pricing-plans:2",
      "rn-3-5:5",
      "rn-3-6:2",
      "eng-ingest-architecture:1",
      "pm-inc-2025-07:0",
      "pricing-plans:4"
    ],
    "best": [
      "rn-3-5:0",
      "spec-ingest-api:3",
      "pricing-plans:0",
      "rn-3-5:4",
      "rn-3-5:1"
    ],
    "first": [
      "rn-3-5:0",
      "rn-4-0:0",
      "pricing-plans:0",
      "rn-3-5:1",
      "rn-3-6:0"
    ],
    "at": [
      -0.127,
      0.114,
      0.025
    ],
    "note": "Two versions of the answer exist, and it cites both."
  },
  {
    "question": "What is the exact package name of the JavaScript SDK?",
    "kind": "fact_lookup",
    "verdict": "supported",
    "answer": "The corpus does not contain sufficient evidence to answer this question.",
    "cites": [],
    "near": [
      "spec-sdks-kql:0",
      "onboarding-guide:1",
      "spec-sdks-kql:1",
      "spec-trails:0",
      "product-faq:5",
      "rn-3-4:2",
      "rn-3-4:4",
      "rn-3-4:3",
      "spec-sdks-kql:2",
      "spec-trails:2",
      "rn-3-6:0",
      "rn-3-6:4",
      "rn-3-5:5",
      "spec-trails:5",
      "spec-sdks-kql:5",
      "spec-trails:1",
      "eng-ingest-architecture:7",
      "spec-beacons:3",
      "rn-3-6:2",
      "spec-ingest-api:3",
      "eng-osprey-query-engine:0",
      "spec-sdks-kql:3",
      "spec-sdks-kql:4",
      "spec-ingest-api:0",
      "eng-ingest-architecture:3"
    ],
    "best": [
      "spec-sdks-kql:0",
      "rn-3-4:3",
      "onboarding-guide:1",
      "spec-trails:0",
      "rn-3-4:2"
    ],
    "first": [
      "spec-sdks-kql:0",
      "rn-3-4:3",
      "rn-3-4:2",
      "onboarding-guide:1",
      "rn-3-5:5"
    ],
    "at": [
      0.275,
      -0.139,
      -0.149
    ],
    "note": "The passages looked close enough to pass the check, but none of them holds the name. The last agent is told to say so instead of guessing."
  },
  {
    "question": "What is the best recipe for biryani?",
    "kind": "fact_lookup",
    "verdict": "insufficient_evidence",
    "answer": "The corpus does not contain sufficient evidence to answer this question.",
    "cites": [],
    "near": [
      "rn-3-5:0",
      "rn-3-5:4",
      "rn-3-5:5",
      "spec-sdks-kql:5",
      "pricing-plans:3",
      "rn-3-4:3",
      "pm-inc-2025-07:5",
      "onboarding-guide:1",
      "eng-ingest-architecture:7",
      "spec-ingest-api:2",
      "pricing-plans:4",
      "rn-3-6:0",
      "pricing-plans:0",
      "spec-ingest-api:0",
      "eng-ingest-architecture:0",
      "eng-ingest-architecture:1",
      "spec-ingest-api:5",
      "policy-security-compliance:0",
      "pricing-plans:2",
      "rn-3-6:2",
      "rn-4-0:0",
      "rn-4-1:2",
      "eng-deploy-runbook:0",
      "spec-ingest-api:6",
      "spec-ingest-api:1"
    ],
    "best": [
      "spec-sdks-kql:5",
      "rn-3-5:0",
      "rn-3-5:4",
      "rn-3-5:5",
      "pricing-plans:3"
    ],
    "first": [
      "rn-3-5:0",
      "rn-3-5:4",
      "rn-3-5:5",
      "rn-3-4:3",
      "onboarding-guide:1"
    ],
    "at": [
      -0.214,
      -0.792,
      0.264
    ],
    "note": "Nothing in the documents comes near, so it stops before writing anything."
  }
];
