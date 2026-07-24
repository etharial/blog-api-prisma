# Lab Exercise: Blog API with Prisma

Week 8 · Database Integration · Next.js + TypeScript + PostgreSQL (Neon) + Prisma

## Goal

Build a small blog backend with **persistent PostgreSQL storage**, replacing last week’s in-memory array.

By the end of this lab you will:

1. Connect Next.js to a Neon Postgres database with Prisma
2. Read published posts (and authors) from a Server Component
3. Create posts through a Route Handler
4. *(Bonus)* Delete posts inside a transaction that also writes an audit log, with cascading comment cleanup

---

## Prerequisites

- Node.js 20+
- A free [Neon](https://neon.tech) account
- Basic familiarity with the Next.js App Router

---

## Project layout

```text
blog-api-prisma/
├── app/
│   ├── page.tsx                 # Lab overview
│   ├── blog/
│   │   ├── page.tsx             # Step 2 — Server Component (read)
│   │   ├── create-post-form.tsx # UI for Step 3
│   │   └── delete-post-button.tsx
│   └── api/posts/
│       ├── route.ts             # Step 3 — POST (create)
│       └── [id]/route.ts        # Bonus — DELETE + transaction
├── lib/prisma.ts                # Shared Prisma Client singleton
├── prisma/
│   ├── schema.prisma            # Step 1 — models
│   └── seed.ts                  # Sample user + posts
├── .env.example                 # Template for DATABASE_URL
└── README.md
```

---

## Setup

```bash
npm install
cp .env.example .env
```

Open `.env` and paste your Neon connection string:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
```

In the Neon dashboard, prefer the **pooled** connection string when deploying to serverless hosts.

---

## Step 1 — Database setup

### 1. Create a Neon database

1. Go to [https://console.neon.tech](https://console.neon.tech)
2. Create a free project
3. Copy the `DATABASE_URL` into `.env`

### 2. Prisma is already initialized

This repo includes `prisma/schema.prisma` with the lab models:

| Model     | Purpose                                      |
|-----------|----------------------------------------------|
| `User`    | Authors of posts                             |
| `Post`    | Blog posts (`published`, `authorId`, …)      |
| `Comment` | Bonus — cascade-deleted with their post      |
| `AuditLog`| Bonus — written when a post is deleted       |

Key relation from the lecture:

```prisma
model Post {
  id        Int     @id @default(autoincrement())
  title     String
  published Boolean @default(false)
  authorId  Int
  author    User    @relation(fields: [authorId], references: [id])
  comments  Comment[]
}
```

### 3. Apply the migration

```bash
npx prisma migrate dev --name init
```

This:

- Creates tables in Neon
- Saves SQL under `prisma/migrations/`
- Generates Prisma Client types

### 4. Seed sample data (recommended)

```bash
npm run db:seed
```

Creates `alice@example.com` with one published post, one draft, and a sample comment.

---

## Step 2 — Read data

**File:** `app/blog/page.tsx`

This is a **Server Component**. It queries Prisma directly — no `useEffect`, no client fetch for the list:

```ts
const posts = await prisma.post.findMany({
  where: { published: true },
  include: { author: true },
  orderBy: { createdAt: "desc" },
});
```

Open [http://localhost:3000/blog](http://localhost:3000/blog) after starting the app.

Only **published** posts appear. Drafts stay in the database but are filtered out.

---

## Step 3 — Create a post

**File:** `app/api/posts/route.ts`

The Route Handler:

1. Accepts `POST` with JSON `{ title, authorId, content?, published? }`
2. Validates `title` and `authorId`
3. Creates the row with `prisma.post.create()`
4. Returns `201` with the new post

Example with curl:

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"My API post\",\"authorId\":1,\"published\":true}"
```

The form on `/blog` calls the same endpoint.

---

## Bonus challenge

### Delete endpoint + audit log transaction

**File:** `app/api/posts/[id]/route.ts`

Deleting a post runs two writes atomically:

```ts
await prisma.$transaction([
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
```

If either write fails, **both** are rolled back.

### Cascading deletes

In `schema.prisma`, comments reference posts with:

```prisma
post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
```

When a post is deleted, its comments are removed automatically so you never leave orphaned rows.

Try it from the **Delete** button on `/blog`, or:

```bash
curl -X DELETE http://localhost:3000/api/posts/1
```

Then inspect audit rows in [Prisma Studio](https://www.prisma.io/studio):

```bash
npx prisma studio
```

---

## Run the app

```bash
npm run dev
```

| URL | What it is |
|-----|------------|
| `/` | Lab overview |
| `/blog` | Published posts + create/delete UI |
| `GET /api/posts` | List all posts (JSON) |
| `POST /api/posts` | Create a post |
| `DELETE /api/posts/:id` | Delete + audit log |

---

## Useful npm scripts

| Script | Command |
|--------|---------|
| `npm run dev` | Start Next.js |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:seed` | Seed sample users/posts |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:generate` | Regenerate Prisma Client |

---

## Checklist

- [ ] Neon project created and `DATABASE_URL` set in `.env`
- [ ] `npx prisma migrate dev --name init` succeeded
- [ ] Seed ran (`alice@example.com` exists)
- [ ] `/blog` shows published posts with author names
- [ ] Creating a post via the form (or curl) works
- [ ] *(Bonus)* Deleting a post creates an `AuditLog` row
- [ ] *(Bonus)* Comments on a deleted post are gone (`onDelete: Cascade`)

---

## Troubleshooting

**`Environment variable not found: DATABASE_URL`**  
Make sure `.env` exists in the project root (not only `.env.example`) and restart `npm run dev`.

**`P1001: Can't reach database server`**  
Check the Neon connection string, SSL (`?sslmode=require`), and that the Neon project is not suspended.

**`Foreign key constraint failed` on create**  
`authorId` must match an existing `User.id`. Run `npm run db:seed` first.

**Too many connections in serverless**  
Use Neon’s **pooled** connection string (and keep the shared Prisma client in `lib/prisma.ts`).

---

## Reference (from class)

- Server Components → **reads**
- Route Handlers → **writes** / external clients
- Prisma Migrate → schema changes as versioned SQL
- `$transaction` → atomic multi-step writes
- `onDelete: Cascade` → referential integrity without orphaned children
