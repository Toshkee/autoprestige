/** Slowly moving band of words under the showroom (pure CSS, two copies so it loops seamlessly) */
export function Marquee({ items }: { items: string[] }) {
  const row = (copy: number) => (
    <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy > 0}>
      {items.map((t, i) => (
        <span key={t} className="flex items-center">
          <span className={`display px-6 text-[22px] leading-none whitespace-nowrap lg:px-10 lg:text-[36px] ${i % 2 ? "outline-text" : "chrome"}`}>{t}</span>
          <svg width="14" height="14" viewBox="0 0 14 14" className="flex-none text-fg/40" aria-hidden>
            <path d="M7 0 8.6 5.4 14 7 8.6 8.6 7 14 5.4 8.6 0 7 5.4 5.4Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden border-y border-line py-5 lg:py-7">
      <div className="flex w-max animate-[marquee_40s_linear_infinite]">{[0, 1].map(row)}</div>
    </div>
  );
}
