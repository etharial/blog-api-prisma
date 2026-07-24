import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const posts = await prisma.post.findMany({
    include: { author: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(posts);
}

function emailFromName(name: string) {
  const slug =
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "author";

  return `${slug}-${Date.now()}@prism.local`;
}

async function resolveAuthor(input: {
  authorName?: unknown;
  authorId?: unknown;
}) {
  const { authorName, authorId } = input;

  if (typeof authorName === "string" && authorName.trim()) {
    const name = authorName.trim();

    const existing = await prisma.user.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
      },
    });

    if (existing) {
      if (existing.name !== name) {
        return prisma.user.update({
          where: { id: existing.id },
          data: { name },
        });
      }
      return existing;
    }

    return prisma.user.create({
      data: {
        name,
        email: emailFromName(name),
      },
    });
  }

  if (
    authorId !== undefined &&
    authorId !== null &&
    !Number.isNaN(Number(authorId))
  ) {
    const author = await prisma.user.findUnique({
      where: { id: Number(authorId) },
    });

    if (!author) {
      return null;
    }

    return author;
  }

  return undefined;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, content, authorId, authorName, published } = body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "title is required" },
        { status: 400 },
      );
    }

    const author = await resolveAuthor({ authorName, authorId });

    if (author === undefined) {
      return NextResponse.json(
        { error: "authorName is required" },
        { status: 400 },
      );
    }

    if (author === null) {
      return NextResponse.json(
        { error: `No user found with id ${authorId}` },
        { status: 404 },
      );
    }

    const post = await prisma.post.create({
      data: {
        title: title.trim(),
        content: typeof content === "string" ? content : undefined,
        published: Boolean(published),
        authorId: author.id,
      },
      include: { author: true },
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("POST /api/posts failed:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
