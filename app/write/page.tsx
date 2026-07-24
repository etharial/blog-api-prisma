import { CreatePostForm } from "@/components/create-post-form";
import { PostCard } from "@/components/post-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Write",
};

export default async function WritePage() {
  let authors: Array<{ id: number; email: string; name: string | null }> = [];
  let posts: Array<{
    id: number;
    title: string;
    content: string | null;
    published: boolean;
    createdAt: Date;
    author: { id: number; email: string; name: string | null };
  }> = [];
  let dbError: string | null = null;

  try {
    ;[authors, posts] = await Promise.all([
      prisma.user.findMany({ orderBy: { name: "asc" } }),
      prisma.post.findMany({
        include: { author: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);
  } catch (error) {
    console.error(error);
    dbError = "Could not reach the database. Confirm DATABASE_URL and try again.";
  }

  return (
    <main className="site-shell py-12 sm:py-16">
      <header className="mb-10 max-w-2xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
          Studio
        </p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-white">
          Write
        </h1>
        <p className="text-[var(--muted)] leading-7">
          Compose a new article for the public journal. Published pieces appear
          on the home feed instantly.
        </p>
      </header>

      {dbError ? (
        <p className="glass-panel mb-8 p-5 text-[#f0b39a]">{dbError}</p>
      ) : null}

      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <CreatePostForm authors={authors} />

        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              All posts
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Includes drafts. Remove cleans up comments and writes an audit
              entry.
            </p>
          </div>

          {posts.length === 0 ? (
            <div className="glass-panel p-6 text-sm text-[var(--muted)]">
              Nothing here yet — publish your first piece.
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post, index) => (
                <PostCard
                  key={post.id}
                  post={post}
                  showDelete
                  index={index}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
