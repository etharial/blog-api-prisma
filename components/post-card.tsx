"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { DeletePostButton } from "./delete-post-button";

export type PostCardPost = {
  id: number;
  title: string;
  content: string | null;
  createdAt: Date | string;
  published?: boolean;
  author: { name: string | null; email: string };
};

type PostCardProps = {
  post: PostCardPost;
  showDelete?: boolean;
  featured?: boolean;
  index?: number;
};

function excerpt(content: string | null, max = 140) {
  if (!content) return "Open the piece for the full story.";
  if (content.length <= max) return content;
  return `${content.slice(0, max).trimEnd()}…`;
}

function formatDate(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function PostCard({
  post,
  showDelete = false,
  featured = false,
  index = 0,
}: PostCardProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  const delayClass =
    index === 0
      ? "fade-up"
      : index === 1
        ? "fade-up fade-up-delay-1"
        : index === 2
          ? "fade-up fade-up-delay-2"
          : "fade-up fade-up-delay-3";

  return (
    <>
      <article
        className={`group relative overflow-hidden rounded-[20px] border border-[var(--border)] bg-[rgba(13,13,22,0.85)] p-5 shadow-[var(--shadow)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[rgba(168,85,247,0.45)] ${featured ? "sm:col-span-2 sm:p-7" : ""} ${delayClass}`}
      >
        <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[rgba(168,85,247,0.18)] blur-3xl" />
          <div className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-[rgba(227,109,63,0.12)] blur-3xl" />
        </div>

        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[rgba(168,85,247,0.35)] bg-[var(--accent-soft)] px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#c084fc]">
              {post.published === false ? "Draft" : "Article"}
            </span>
            <span className="rounded-full border border-white/10 px-3 py-1 text-[0.7rem] font-semibold text-white/55">
              {formatDate(post.createdAt)}
            </span>
          </div>

          <h3
            className={`font-display font-bold leading-tight text-white ${featured ? "text-2xl sm:text-3xl" : "text-xl"}`}
          >
            {post.title}
          </h3>

          <p
            className={`leading-7 text-[var(--muted)] ${featured ? "max-w-2xl text-base" : "text-sm"}`}
          >
            {excerpt(post.content, featured ? 220 : 140)}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-sm text-white/55">
              by{" "}
              <span className="font-semibold text-white/85">
                {post.author.name ?? post.author.email}
              </span>
            </p>

            <div className="flex items-center gap-2">
              {showDelete ? <DeletePostButton postId={post.id} /> : null}
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#0b0b0b] transition hover:translate-x-1 hover:bg-[#f2e9ff]"
              >
                Read
                <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {open ? (
        <PostReadModal
          post={post}
          titleId={titleId}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function PostReadModal({
  post,
  titleId,
  onClose,
}: {
  post: PostCardPost;
  titleId: string;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (!mounted) return null;

  const author = post.author.name ?? post.author.email;
  const body = post.content?.trim() || "No body was written for this post.";

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close post"
        className="absolute inset-0 bg-[rgba(5,5,10,0.78)] backdrop-blur-md transition"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[1] flex max-h-[min(880px,92vh)] w-full max-w-[720px] flex-col overflow-hidden rounded-[24px] border border-[rgba(168,85,247,0.35)] bg-[rgba(12,12,20,0.96)] shadow-[0_30px_80px_rgba(0,0,0,0.55),0_0_60px_rgba(168,85,247,0.18)] animate-[fade-up_0.28s_ease]"
      >
        <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--accent),#d946ef)] text-sm font-bold text-white"
            >
              {author.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{author}</p>
              <p className="truncate text-xs text-white/50">
                {formatDateTime(post.createdAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-lg text-white/80 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          <p className="mb-3 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            {post.published === false ? "Draft" : "Full post"}
          </p>
          <h2
            id={titleId}
            className="font-display text-balance text-2xl font-bold leading-tight text-white sm:text-3xl"
          >
            {post.title}
          </h2>
          <div className="mt-6 whitespace-pre-wrap text-[1.02rem] leading-8 text-[rgba(255,255,255,0.78)]">
            {body}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-[var(--border)] px-5 py-4 sm:px-6">
          <p className="text-xs text-white/40">Press Esc to close</p>
          <button type="button" onClick={onClose} className="btn-ghost !px-4 !py-2 text-sm">
            Done
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
