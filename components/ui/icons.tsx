import type { SVGProps } from "react";
import type { LinkKey } from "@/lib/config";

type P = SVGProps<SVGSVGElement>;

const base = (props: P) => ({
  width: 16,
  height: 16,
  "aria-hidden": true,
  focusable: false,
  ...props,
});

export function GitHubIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(props)}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export function LinkedInIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(props)}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function LeetCodeIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(props)}>
      <path d="M13.48 0a1.37 1.37 0 0 0-.96.44L7.12 6.22l-4.38 4.7a5.26 5.26 0 0 0-1.21 2.1 5.6 5.6 0 0 0 0 2.7c.17.67.47 1.3.89 1.85l4.58 4.98a5.4 5.4 0 0 0 7.65.29l2.54-2.4a1.38 1.38 0 1 0-1.9-2l-2.54 2.4a2.65 2.65 0 0 1-3.75-.14l-4.42-4.82a2.73 2.73 0 0 1-.58-1.18 2.9 2.9 0 0 1 0-1.27c.1-.39.29-.75.56-1.05l4.4-4.73 5.42-5.84A1.38 1.38 0 0 0 13.48 0Zm-2.87 12.37a1.38 1.38 0 1 0 0 2.75h9.98a1.38 1.38 0 1 0 0-2.75h-9.98Z" />
    </svg>
  );
}

/** Three ascending bars, after the Codeforces mark. */
export function CodeforcesIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(props)}>
      <rect x="2" y="9" width="5" height="12" rx="1" />
      <rect x="9.5" y="3" width="5" height="18" rx="1" />
      <rect x="17" y="12" width="5" height="9" rx="1" />
    </svg>
  );
}

/** Neutral code-bracket glyph used for CodeChef. */
export function CodeChefIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...base(props)}>
      <path d="M8 6 2.5 12 8 18M16 6l5.5 6-5.5 6M13.5 4l-3 16" />
    </svg>
  );
}

export function MailIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...base(props)}>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="m3.5 6 8.5 7 8.5-7" />
    </svg>
  );
}

export function FileIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...base(props)}>
      <path d="M14 3H6v18h12V7l-4-4Z" />
      <path d="M14 3v4h4M9 13h6M9 17h6" />
    </svg>
  );
}

export function ArrowUpRight(props: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" {...base(props)}>
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
    </svg>
  );
}

export function ArrowRight(props: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" {...base(props)}>
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

export function LinkIcon({ k, ...props }: P & { k: LinkKey }) {
  switch (k) {
    case "github":
      return <GitHubIcon {...props} />;
    case "linkedin":
      return <LinkedInIcon {...props} />;
    case "leetcode":
      return <LeetCodeIcon {...props} />;
    case "codeforces":
      return <CodeforcesIcon {...props} />;
    case "codechef":
      return <CodeChefIcon {...props} />;
    case "email":
      return <MailIcon {...props} />;
    case "resume":
      return <FileIcon {...props} />;
  }
}
