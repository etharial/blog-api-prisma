"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useId, useState } from "react";

type Author = {
  id: number;
  email: string;
  name: string | null;
};

export function CreatePostForm({ authors = [] }: { authors?: Author[] }) {
  const router = useRouter();
  const authorListId = useId();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [authorName, setAuthorName] = useState(
    authors[0]?.name ?? authors[0]?.email ?? "",
  );
  const [published, setPublished] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const suggestions = Array.from(
    new Set(
      authors
        .map((author) => author.name?.trim() || author.email)
        .filter(Boolean),
    ),
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content: content || undefined,
          authorName: authorName.trim(),
          published,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Failed to create post");
        return;
      }

      setTitle("");
      setContent("");
      setMessage(`Published “${data.title}” as ${data.author?.name ?? authorName}`);
      router.refresh();
      router.push("/");
    } catch {
      setError("Network error creating post");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="glass-panel space-y-6 p-6 sm:p-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
          New piece
        </p>
        <h2 className="font-display text-2xl font-bold text-white">
          Write something worth reading
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Title and author name are required. Type any display name — new
          authors are created automatically.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        <label className="block space-y-2 text-sm">
          <span className="font-semibold text-white/85">Title</span>
          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="field"
            placeholder="A sharp headline"
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span className="font-semibold text-white/85">Body</span>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={8}
            className="field resize-y"
            placeholder="Start writing…"
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span className="font-semibold text-white/85">Author name</span>
          <input
            required
            list={authorListId}
            value={authorName}
            onChange={(event) => setAuthorName(event.target.value)}
            className="field"
            placeholder="Your display name"
            autoComplete="name"
          />
          <datalist id={authorListId}>
            {suggestions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <span className="block text-xs text-white/45">
            Type a custom name, or pick a previous author from the suggestions.
          </span>
        </label>

        <label className="flex items-center gap-3 text-sm text-white/80">
          <input
            type="checkbox"
            checked={published}
            onChange={(event) => setPublished(event.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          Publish immediately
        </label>

        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Publishing…" : "Publish post"}
        </button>
      </form>

      {message ? (
        <p className="text-sm font-medium text-[#00d0a7]">{message}</p>
      ) : null}
      {error ? (
        <p className="text-sm font-medium text-[#f0b39a]">{error}</p>
      ) : null}
    </section>
  );
}
