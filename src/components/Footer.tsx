export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-background">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 md:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="hidden sm:block font-body text-sm text-on-background">
          Cinemood distills public review samples into clear audience verdicts. Sample sentiment
          does not represent every viewer.
        </p>
        <p className="sm:hidden font-mono text-xs text-on-background text-center">
          CINEMOOD · NO FABRICATED DATA
        </p>
        <span className="hidden sm:inline font-mono text-xs text-on-background shrink-0 whitespace-nowrap">
          NO FABRICATED DATA
        </span>
      </div>
    </footer>
  );
}
