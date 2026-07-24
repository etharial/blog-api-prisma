import Link from "next/link";
import { PostCard } from "@/components/post-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let posts: Array<{
    id: number;
    title: string;
    content: string | null;
    createdAt: Date;
    author: { id: number; email: string; name: string | null };
  }> = [];
  let dbError: string | null = null;

  try {
    posts = await prisma.post.findMany({
      where: { published: true },
      include: { author: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error(error);
    dbError = "Stories are briefly offline. Check back in a moment.";
  }

  const [featured, ...rest] = posts;

  return (
    <main>
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute right-[-8%] top-[-20%] h-[420px] w-[420px] rounded-full bg-[rgba(168,85,247,0.22)] blur-[90px]" />
          <div className="absolute bottom-[-30%] left-[-5%] h-[360px] w-[360px] rounded-full bg-[rgba(227,109,63,0.16)] blur-[100px]" />
          <div
            className="absolute right-[8%] top-[22%] h-48 w-48 rounded-full border border-[rgba(168,85,247,0.25)]"
            style={{ animation: "soft-pulse 6s ease-in-out infinite" }}
          />
          <div className="absolute right-[14%] top-[30%] h-28 w-28 rounded-full border border-[rgba(217,70,239,0.2)]" />
        </div>

        <div className="site-shell relative grid min-h-[calc(100vh-74px)] items-center gap-10 py-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-7">
            <p className="fade-up text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
              Prism journal
            </p>
            <h1 className="fade-up fade-up-delay-1 font-display max-w-[11ch] text-balance text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold leading-[1.05] tracking-tight text-white">
              Stories from the purple night.
            </h1>
            <p className="fade-up fade-up-delay-2 max-w-xl text-lg leading-8 text-[var(--muted)]">
              Essays and field notes on design, code, and the craft of making
              digital spaces feel human.
            </p>
            <div className="fade-up fade-up-delay-3 flex flex-wrap gap-3">
              <a href="#latest" className="btn-primary">
                Read the latest
              </a>
              <Link href="/write" className="btn-ghost">
                Start writing
              </Link>
            </div>
          </div>

          <div className="fade-up fade-up-delay-2 relative hidden min-h-[340px] lg:block">
            <div className="absolute inset-6 rounded-[28px] border border-[rgba(168,85,247,0.28)] bg-[linear-gradient(160deg,rgba(168,85,247,0.22),rgba(13,13,22,0.4)_45%,rgba(227,109,63,0.16))] shadow-[var(--shadow)] backdrop-blur-sm" />
            <div className="absolute inset-x-10 bottom-10 top-16 overflow-hidden rounded-[22px] border border-white/10 bg-[rgba(7,8,14,0.72)] p-6">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-[#ff00d9]">
                Featured signal
              </p>
              <p className="mt-4 font-display text-2xl font-bold leading-snug text-white">
                {featured?.title ?? "Your next piece lives here."}
              </p>
              <p className="mt-3 line-clamp-4 text-sm leading-6 text-[var(--muted)]">
                {featured?.content ??
                  "Publish from /write and it will glow on the public feed."}
              </p>
              <div className="mt-6 flex items-center justify-between text-xs text-white/50">
                <span>
                  {featured
                    ? (featured.author.name ?? featured.author.email)
                    : "Prism"}
                </span>
                <span>
                  {featured
                    ? featured.createdAt.toLocaleDateString()
                    : "soon"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="latest" className="site-shell scroll-mt-28 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              Latest
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-white">
              On the feed
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)]">
            {posts.length} published{" "}
            {posts.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        {dbError ? (
          <p className="glass-panel p-5 text-[var(--muted)]">{dbError}</p>
        ) : null}

        {!dbError && posts.length === 0 ? (
          <div className="glass-panel space-y-4 p-8 text-center">
            <h3 className="font-display text-xl font-bold">No stories yet</h3>
            <p className="mx-auto max-w-md text-sm text-[var(--muted)]">
              The feed is ready. Publish the first piece and it will land here.
            </p>
            <Link href="/write" className="btn-primary inline-flex">
              Write the first post
            </Link>
          </div>
        ) : null}

        {posts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {featured ? (
              <PostCard key={featured.id} post={featured} featured index={0} />
            ) : null}
            {rest.map((post, index) => (
              <PostCard key={post.id} post={post} index={index + 1} />
            ))}
          </div>
        ) : null}
      </section>
    </main>
  );
}
