import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border)]">
      <div className="site-shell grid gap-8 py-12 sm:grid-cols-[1.2fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="font-display text-xl font-bold lowercase">prism</p>
          <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">
            Notes on building, design, and the quiet craft of shipping things
            that feel alive.
          </p>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-white/90">
            <span className="h-2 w-2 rounded-full bg-[#00d0a7]" />
            Publishing weekly
          </span>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            Explore
          </p>
          <div className="flex flex-col gap-2 text-sm text-white/85">
            <Link href="/" className="no-underline hover:text-white">
              Home
            </Link>
            <Link href="/#latest" className="no-underline hover:text-white">
              Latest articles
            </Link>
            <Link href="/write" className="no-underline hover:text-white">
              Write a post
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            Stack
          </p>
          <p className="text-sm leading-6 text-[var(--muted)]">
            Built with Next.js, Prisma, and Neon Postgres — a small public
            journal with a persistent backend.
          </p>
        </div>
      </div>

      <div className="border-t border-[var(--border)]">
        <div className="site-shell flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-white/45">
          <p>© {new Date().getFullYear()} Prism</p>
          <p>Made for the open web</p>
        </div>
      </div>
    </footer>
  );
}
