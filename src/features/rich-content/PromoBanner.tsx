export interface PromoBannerProps {
  eyebrow?: string;
  title: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

/** Pure full-width promotional banner. Its width comes from the grid slot it sits in. */
export function PromoBanner({ eyebrow, title, body, ctaLabel, ctaHref = "#" }: PromoBannerProps) {
  return (
    <aside className="flex flex-col items-start gap-3 rounded-lg bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">{eyebrow}</p>
        )}
        <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
        {body && <p className="mt-1 text-sm text-white/90">{body}</p>}
      </div>
      {ctaLabel && (
        <a
          href={ctaHref}
          className="shrink-0 rounded-md bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-white/90"
        >
          {ctaLabel}
        </a>
      )}
    </aside>
  );
}
