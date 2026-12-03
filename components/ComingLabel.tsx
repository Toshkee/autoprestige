/** "U dolasku": a car on its way to the showroom. Solid silver, so it stands apart from the outlined labels. */
export function ComingLabel({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-tag bg-fg leading-none font-semibold tracking-[0.18em] text-night uppercase ${className}`}>
      <span className="size-1.5 flex-none animate-pulse bg-night" aria-hidden />U dolasku
    </span>
  );
}
