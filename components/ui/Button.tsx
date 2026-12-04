import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline";
  external?: boolean;
  download?: boolean;
};

const styles = {
  solid:
    "bg-accent text-ink hover:bg-paper border border-accent hover:border-paper",
  outline:
    "border border-line text-paper hover:border-accent hover:text-accent",
};

export function Button({ href, children, variant = "outline", external, download }: Props) {
  const cls = `group inline-flex h-11 items-center gap-2.5 px-5 text-sm transition-colors duration-300 ${styles[variant]}`;
  if (external || download) {
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(download ? { download: true } : {})}
      >
        {children}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
