import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const SAMPLE_AUTHORS = [
  { name: "Aarav Mehta", email: "aarav.mehta@example.com" },
  { name: "Priya Nair", email: "priya.nair@example.com" },
  { name: "Rohan Kulkarni", email: "rohan.kulkarni@example.com" },
  { name: "Ananya Verma", email: "ananya.verma@example.com" },
  { name: "Vikram Singh", email: "vikram.singh@example.com" },
  { name: "Sneha Joshi", email: "sneha.joshi@example.com" },
];

export const SAMPLE_BLOGS = [
  {
    authorEmail: "aarav.mehta@example.com",
    title: "What debugging CORS at 1 AM actually taught me",
    content: `Last week I deployed my frontend on Vercel and my backend on Render, opened the live link feeling pretty proud, and immediately saw "Failed to fetch" in red.

Everything worked on localhost, so I spent twenty minutes blaming my database connection string before finally opening the browser Network tab. Sure enough, the API was fine. It was just rejecting requests from the new Vercel domain because CORS_ORIGIN was still pointing to localhost:5173.

After fixing that one environment variable, the whole feed loaded in under a second. Lesson learned: always check the browser console and response headers before rewriting backend code.`,
  },
  {
    authorEmail: "priya.nair@example.com",
    title: "Why I stopped over-engineering my college side projects",
    content: `For a long time, every time I started a small web project, I would waste the first three days setting up Docker Compose, Redis, message queues, and five folders of abstractions I did not even need yet. Most of those projects never got finished.

This semester I tried the opposite approach. One clean React frontend, one Express server, and a single SQL schema with two tables. I got the login flow and CRUD routes working in an afternoon, and actually had time left to polish the mobile layout and write proper tests.

Shipping something simple that real people can click around on beats a half-finished architecture diagram every single time.`,
  },
  {
    authorEmail: "rohan.kulkarni@example.com",
    title: "Sunday filter coffee and cleaning up messy React components",
    content: `Put on some lo-fi music this morning in Pune with a cup of filter coffee and decided to clean up a React page that had grown to almost 400 lines.

Nothing was technically broken, but scrolling up and down to find where the delete modal state lived was getting annoying. Splitting out a small Pagination component and a separate ConfirmModal made the main page way easier to read.

You do not need a complicated state library for small apps. Most of the time, keeping components focused on one job and naming props clearly solves 90% of the clutter.`,
  },
  {
    authorEmail: "ananya.verma@example.com",
    title: "Notes on writing auth checks on both frontend and backend",
    content: `When I first added user login to a project, I thought hiding the Edit and Delete buttons in React was enough. A friend tested my API with curl and updated one of my posts without even opening the browser.

That was a good wake-up call. Hiding buttons in the UI is just for a cleaner user experience. The real security check has to happen on the server, comparing the logged-in user ID from the JWT against the post's authorId before touching the database.

If they do not match, returning a clear 403 Forbidden response keeps things safe no matter how someone calls your endpoints.`,
  },
  {
    authorEmail: "vikram.singh@example.com",
    title: "Pagination edge cases I missed on my first try",
    content: `Offset pagination looks trivial on paper until you actually test it with real data.

On my first attempt, deleting the only post on page 2 left the UI stuck on an empty screen with "Page 2 of 1", and searching for a keyword while sitting on page 3 returned zero results because the page number did not reset back to 1.

Resetting the page query parameter whenever a new search is submitted and clamping totalPages to at least 1 fixed both issues cleanly. Small details like that make an app feel solid when someone tests it.`,
  },
  {
    authorEmail: "sneha.joshi@example.com",
    title: "Switching from scattered sticky notes to a proper reading log",
    content: `My desk used to be covered in yellow sticky notes with half-written terminal commands, random article links, and bug reminders that I lost every two weeks.

I started keeping short write-ups of whatever I fixed each week in a simple blog format instead. Writing a quick three-paragraph explanation of a problem forces me to actually understand why the fix worked, and searching old posts later saves me from solving the same bug twice.

It does not have to be fancy or long. Even a two-minute read helps future you out.`,
  },
  {
    authorEmail: "aarav.mehta@example.com",
    title: "Local SQLite vs hosted Postgres for quick iteration",
    content: `Waiting on remote database connections during local UI tweaks used to slow me down a lot, especially on patchy hostel Wi-Fi.

Using SQLite locally while keeping a matching PostgreSQL schema for production gave me the best of both worlds. Anyone cloning the repository can run the app in less than a minute without installing Postgres locally, and when it goes live on Render, it runs against a real managed Postgres database.`,
  },
  {
    authorEmail: "priya.nair@example.com",
    title: "Checking mobile layout early saves a lot of rework later",
    content: `I used to build an entire app on a 15-inch laptop screen and only resize the browser window right before submitting. Every single time, the navbar links wrapped awkwardly and buttons overflowed off the right edge.

Now I keep DevTools open in mobile view while building the header and cards. Spending ten minutes adding a clean mobile menu drawer and responsive padding right at the start is much easier than fixing broken CSS across six pages at the end.`,
  },
];

async function main() {
  const existingBlogs = await prisma.blog.count();
  if (existingBlogs > 0) {
    console.log("Database already seeded. Skipping.");
    return;
  }

  const passwordHash = await bcrypt.hash("Password123!", 10);
  const authorMap = new Map<string, number>();

  for (const author of SAMPLE_AUTHORS) {
    const user = await prisma.user.upsert({
      where: { email: author.email },
      update: {},
      create: {
        name: author.name,
        email: author.email,
        passwordHash,
      },
    });
    authorMap.set(author.email, user.id);
  }

  for (const post of SAMPLE_BLOGS) {
    const authorId = authorMap.get(post.authorEmail);
    if (!authorId) continue;
    await prisma.blog.create({
      data: {
        title: post.title,
        content: post.content,
        authorId,
      },
    });
  }

  console.log(
    `Seeded ${SAMPLE_AUTHORS.length} authors and ${SAMPLE_BLOGS.length} blog posts.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
