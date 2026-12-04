"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site, getLinks } from "@/lib/config";
import { LinkIcon } from "@/components/ui/icons";

const nav = [
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#skills", label: "Skills" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const socials = getLinks(["github", "linkedin", "leetcode"]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        scrolled || open ? "border-b border-line-soft bg-ink/90 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" className="group flex items-baseline gap-3" aria-label={`${site.name}, home`}>
          <span className="font-serif text-xl leading-none">Sai Amar Chaitanya</span>
          <span className="label hidden lg:inline">{site.role}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7 text-sm text-muted">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-underline transition-colors hover:text-paper">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <span className="h-4 w-px bg-line" aria-hidden />
          <ul className="flex items-center gap-4 text-muted">
            {socials.map((s) => (
              <li key={s.key}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-1 transition-colors hover:text-paper"
                  aria-label={`${s.label} (opens in a new tab)`}
                >
                  <LinkIcon k={s.key} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="label -mr-2 p-2 text-paper md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Primary"
          className="shell flex h-[calc(100dvh-4rem)] flex-col justify-between pb-10 pt-8 md:hidden"
        >
          <ul className="space-y-2">
            {nav.map((n, i) => (
              <li key={n.href} className="border-b border-line-soft">
                <Link href={n.href} className="flex items-baseline gap-4 py-4" onClick={() => setOpen(false)}>
                  <span className="label">0{i + 1}</span>
                  <span className="display text-5xl">{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {socials.map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted">
                  <LinkIcon k={s.key} /> {s.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
