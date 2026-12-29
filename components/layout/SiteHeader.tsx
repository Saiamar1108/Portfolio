"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/lib/config";

const nav = [
  { href: "/#work", label: "Projects" },
  { href: "/#experience", label: "Experience" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // the home page opens on a dark section; globals.css ignores this elsewhere
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const light = document.querySelector("[data-light], [data-scene]");
      setOverHero(!light || light.getBoundingClientRect().top > 32);
    };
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
      data-over-hero={overHero || undefined}
      className={`site-header text-fg fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
        scrolled || open ? "border-line bg-ground" : "border-transparent"
      }`}
    >
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" className="brand text-xl font-bold tracking-tight" aria-label={`${site.name}, home`} onClick={() => setOpen(false)}>
          {site.name}
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-8 text-lg">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="underline-offset-[0.3em] hover:underline">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="-mr-3 min-h-11 px-3 text-lg font-medium md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Primary" className="shell h-[calc(100dvh-4rem)] pt-6 md:hidden">
          <ul>
            {nav.map((n) => (
              <li key={n.href} className="border-b border-line">
                <Link href={n.href} className="display block py-5 text-4xl" onClick={() => setOpen(false)}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
