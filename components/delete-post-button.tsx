"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeletePostButton({ postId }: { postId: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onDelete() {
    setPending(true);
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        alert(data.error ?? "Failed to delete post");
        return;
      }

      router.refresh();
    } catch {
      alert("Network error deleting post");
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onDelete}
      disabled={pending}
      className="rounded-full border border-[rgba(227,109,63,0.4)] bg-[rgba(227,109,63,0.12)] px-3 py-1.5 text-sm font-semibold text-[#f0b39a] transition hover:bg-[rgba(227,109,63,0.22)] disabled:opacity-60"
    >
      {pending ? "Removing…" : "Remove"}
    </button>
  );
}
