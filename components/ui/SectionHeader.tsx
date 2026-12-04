type Props = {
  index: string;
  label: string;
  title: React.ReactNode;
  id?: string;
};

/** Numbered section heading used across the home page. */
export function SectionHeader({ index, label, title, id }: Props) {
  return (
    <header className="relative grid grid-cols-12 gap-x-6 gap-y-6 pt-6">
      <span className="absolute inset-x-0 top-0 h-px origin-left bg-line" aria-hidden data-rule />
      <p className="label col-span-12 md:col-span-3" data-reveal>
        <span className="text-accent">{index}</span>
        <span className="mx-2 text-faint">/</span>
        {label}
      </p>
      <h2
        id={id}
        className="display col-span-12 text-5xl md:col-span-9 md:text-7xl"
        data-split
      >
        {title}
      </h2>
    </header>
  );
}
