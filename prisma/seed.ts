import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      name: "Alice",
      posts: {
        create: [
          {
            title: "Hello from Prisma",
            content: "This published post should appear on /blog.",
            published: true,
          },
          {
            title: "Draft (should stay hidden)",
            content: "Unpublished posts are filtered out of the blog page.",
            published: false,
          },
        ],
      },
    },
  });

  const published = await prisma.post.findFirst({
    where: { authorId: alice.id, published: true },
  });

  if (published) {
    await prisma.comment.create({
      data: {
        body: "Nice first post!",
        postId: published.id,
      },
    });
  }

  console.log("Seeded user:", alice.email);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
