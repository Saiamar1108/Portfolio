import Link from "next/link";

export default function NotFound() {
  return (
    <section className="shell flex min-h-[70dvh] flex-col justify-center pt-28">
      <p className="label">404</p>
      <h1 className="display mt-6 text-6xl md:text-8xl">Nothing to inspect here.</h1>
      <Link href="/" className="link-underline mt-10 w-fit text-muted hover:text-paper">
        Back to the homepage
      </Link>
    </section>
  );
}
