import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * Bonus challenge:
 * Delete a post inside a transaction and write an AuditLog entry.
 * Comments are removed automatically via onDelete: Cascade on the Comment model.
 */
export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const postId = Number(id);

    if (Number.isNaN(postId)) {
      return NextResponse.json({ error: "Invalid post id" }, { status: 400 });
    }

    const existing = await prisma.post.findUnique({ where: { id: postId } });

    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const [deletedPost] = await prisma.$transaction([
      prisma.post.delete({ where: { id: postId } }),
      prisma.auditLog.create({
        data: {
          action: "DELETE",
          entity: "Post",
          entityId: postId,
          details: `Deleted post titled "${existing.title}"`,
        },
      }),
    ]);

    return NextResponse.json({
      deleted: deletedPost,
      message: "Post deleted and audit log created in one transaction",
    });
  } catch (error) {
    console.error("DELETE /api/posts/[id] failed:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
