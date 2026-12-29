import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline";
  external?: boolean;
};

const styles = {
  solid: "bg-accent text-on-accent border-accent hover:opacity-85",
  outline: "border-line bg-ground text-fg hover:border-fg",
};

export function Button({ href, children, variant = "outline", external }: Props) {
  const cls = `inline-flex h-12 items-center gap-2.5 rounded-lg border px-5 text-base font-medium transition duration-200 ${styles[variant]}`;
  if (external || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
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
