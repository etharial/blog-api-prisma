import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/#latest", label: "Articles" },
  { href: "/write", label: "Write" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(10,10,15,0.9)] backdrop-blur-md">
      <div className="site-shell flex min-h-[74px] items-center justify-between gap-4 py-3">
        <Link
          href="/"
          className="font-display text-[1.2rem] font-bold tracking-tight text-white lowercase no-underline"
        >
          prism
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-full border border-[rgba(168,85,247,0.35)] bg-[rgba(12,10,20,0.8)] p-1 sm:flex"
          aria-label="Primary"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm font-bold text-white/65 no-underline transition hover:bg-[var(--accent-soft)] hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/write" className="btn-primary !px-4 !py-2 text-sm sm:hidden">
          Write
        </Link>
      </div>
    </header>
  );
}
