import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log("Database already seeded. Skipping.");
    return;
  }

  const passwordHash = await bcrypt.hash("Password123!", 10);

  const alice = await prisma.user.create({
    data: {
      name: "Alice Johnson",
      email: "alice@example.com",
      passwordHash,
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: "Bob Sharma",
      email: "bob@example.com",
      passwordHash,
    },
  });

  const samplePosts = [
    {
      title: "Designing Resilient REST APIs with Express and TypeScript",
      content: `Building maintainable backend services starts with clear boundaries between routing, validation, and data persistence.

When structuring an Express API, separating route definitions from controller logic keeps handlers concise and easy to test. Using Zod for runtime request validation ensures malformed payloads fail fast with predictable 400 responses before touching your database.

Key practices to follow:
1. Validate every request body, param, and query string at the boundary.
2. Centralize error handling so controllers stay free of repetitive try/catch boilerplate.
3. Enforce ownership checks on every mutation endpoint—never rely solely on UI hiding.
4. Return consistent JSON envelopes for pagination and error responses.`,
      authorId: alice.id,
    },
    {
      title: "Why Pagination Matters for Public Content Feeds",
      content: `Loading every record in a single database query works when a table has ten rows, but quickly degrades response latency and memory usage as content grows.

Offset-based pagination with bounded page sizes (for example, 6 to 12 posts per page) gives readers predictable page navigation while protecting both your database and frontend rendering loop.

In our API, every list request returns total item counts, total pages, and next/previous flags so the UI can render crisp, accessible pagination controls across desktop and mobile viewports.`,
      authorId: alice.id,
    },
    {
      title: "Securing User Sessions with Bcrypt and JSON Web Tokens",
      content: `Authentication is foundational for any multi-user publishing platform. Passwords should never be stored in plaintext—or with fast hashes like SHA-256. Instead, adaptive hashing algorithms such as bcrypt add a unique salt and configurable work factor.

Once credentials are verified, issuing a signed JWT lets stateless backend services authenticate requests via the Authorization Bearer header. Always strip sensitive fields like passwordHash before returning user objects in API responses.`,
      authorId: bob.id,
    },
    {
      title: "Responsive Typography: Crafting Comfortable Reading Experiences",
      content: `A great blog application puts readability first. Long-form technical articles shine when line lengths stay between 60 and 75 characters, line heights breathe comfortably around 1.7, and contrast remains sharp without harsh glare.

On smaller mobile screens, navigation should collapse cleanly into an accessible drawer, action buttons should remain thumb-friendly, and metadata like author names and publish dates should wrap gracefully without horizontal overflow.`,
      authorId: bob.id,
    },
    {
      title: "From Local SQLite to Cloud PostgreSQL with Prisma",
      content: `Developer velocity improves dramatically when anyone can clone a repository and boot the full stack in under a minute without provisioning external infrastructure.

By using SQLite for zero-config local development and PostgreSQL for production cloud deployments, you get instant onboarding locally and ACID-compliant relational durability in the cloud.`,
      authorId: alice.id,
    },
    {
      title: "Building Role & Ownership Guards on Frontend and Backend",
      content: `Authorization has two halves: user experience and security enforcement.

On the frontend, hiding Edit and Delete controls when the logged-in user is not the author prevents confusion. On the backend, checking that blog.authorId matches the authenticated user ID guarantees that unauthorized requests via curl or Postman are rejected with HTTP 403 Forbidden.`,
      authorId: bob.id,
    },
    {
      title: "Automated Integration Testing with Vitest and Supertest",
      content: `Manual click-testing catches visual regressions, while automated API integration tests verify authorization rules, pagination math, and edge cases on every commit.

Using Supertest directly against the Express app lets tests execute rapidly without binding a public network port, verifying signup, login, protected creation, and author-only edits in seconds.`,
      authorId: alice.id,
    },
    {
      title: "Deploying Full-Stack JavaScript Apps to Render and Vercel",
      content: `Modern cloud platforms make deploying decoupled frontends and APIs straightforward.

Static Vite React bundles deploy globally on Vercel's edge network with a single rewrite rule for client-side routing, while Express APIs and managed PostgreSQL databases run cleanly on Render or Railway with environment-driven configuration.`,
      authorId: bob.id,
    },
  ];

  for (const post of samplePosts) {
    await prisma.blog.create({ data: post });
  }

  console.log("Seeded 2 users and 8 blog posts.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

