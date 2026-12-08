import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

const app = createApp();
const testDbPath = path.resolve(process.cwd(), "prisma", "test.db");

beforeAll(async () => {
  execSync("npx prisma db push --skip-generate", {
    stdio: "pipe",
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
  });
  await prisma.blog.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});

describe("SR Blog API", () => {
  let aliceToken = "";
  let bobToken = "";
  let createdBlogId = 0;

  it("returns health status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  describe("Authentication", () => {
    it("signs up a new user and excludes passwordHash", async () => {
      const res = await request(app).post("/api/auth/signup").send({
        name: "Alice",
        email: "Alice@Example.com",
        password: "password123",
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeTypeOf("string");
      expect(res.body.user).toMatchObject({
        name: "Alice",
        email: "alice@example.com",
      });
      expect(res.body.user.passwordHash).toBeUndefined();
      aliceToken = res.body.token;
    });

    it("rejects duplicate email signup with 409", async () => {
      const res = await request(app).post("/api/auth/signup").send({
        name: "Alice Two",
        email: "alice@example.com",
        password: "password123",
      });
      expect(res.status).toBe(409);
    });

    it("rejects invalid signup payload with 400", async () => {
      const res = await request(app).post("/api/auth/signup").send({
        name: "A",
        email: "not-an-email",
        password: "123",
      });
      expect(res.status).toBe(400);
    });

    it("logs in an existing user and rejects wrong password", async () => {
      const badRes = await request(app).post("/api/auth/login").send({
        email: "alice@example.com",
        password: "wrong-password",
      });
      expect(badRes.status).toBe(401);

      const goodRes = await request(app).post("/api/auth/login").send({
        email: "alice@example.com",
        password: "password123",
      });
      expect(goodRes.status).toBe(200);
      expect(goodRes.body.token).toBeTypeOf("string");
    });

    it("returns current user on /api/auth/me only when authenticated", async () => {
      const unauth = await request(app).get("/api/auth/me");
      expect(unauth.status).toBe(401);

      const auth = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${aliceToken}`);
      expect(auth.status).toBe(200);
      expect(auth.body.user.email).toBe("alice@example.com");
    });
  });

  describe("Blogs CRUD, Pagination & Authorization", () => {
    it("blocks unauthenticated blog creation", async () => {
      const res = await request(app).post("/api/blogs").send({
        title: "Unauthorized Post",
        content: "This should not be created without login.",
      });
      expect(res.status).toBe(401);
    });

    it("allows authenticated user to create blogs", async () => {
      const res1 = await request(app)
        .post("/api/blogs")
        .set("Authorization", `Bearer ${aliceToken}`)
        .send({
          title: "First Blog Post",
          content: "Detailed content for the first blog post.",
        });
      expect(res1.status).toBe(201);
      expect(res1.body.blog.title).toBe("First Blog Post");
      expect(res1.body.blog.author.email).toBe("alice@example.com");
      createdBlogId = res1.body.blog.id;

      await request(app)
        .post("/api/blogs")
        .set("Authorization", `Bearer ${aliceToken}`)
        .send({
          title: "Second Blog Post",
          content: "Detailed content for the second blog post.",
        });

      await request(app)
        .post("/api/blogs")
        .set("Authorization", `Bearer ${aliceToken}`)
        .send({
          title: "Third Blog Post",
          content: "Detailed content for the third blog post.",
        });
    });

    it("lists blogs publicly with pagination and search", async () => {
      const page1 = await request(app).get("/api/blogs?page=1&limit=2");
      expect(page1.status).toBe(200);
      expect(page1.body.blogs).toHaveLength(2);
      expect(page1.body.pagination).toMatchObject({
        page: 1,
        limit: 2,
        total: 3,
        totalPages: 2,
        hasNext: true,
        hasPrev: false,
      });

      const page2 = await request(app).get("/api/blogs?page=2&limit=2");
      expect(page2.status).toBe(200);
      expect(page2.body.blogs).toHaveLength(1);
      expect(page2.body.pagination).toMatchObject({
        page: 2,
        hasNext: false,
        hasPrev: true,
      });

      const searchRes = await request(app).get("/api/blogs?search=Second");
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.blogs).toHaveLength(1);
      expect(searchRes.body.blogs[0].title).toBe("Second Blog Post");
    });

    it("shows full blog detail publicly and handles missing IDs", async () => {
      const res = await request(app).get(`/api/blogs/${createdBlogId}`);
      expect(res.status).toBe(200);
      expect(res.body.blog.title).toBe("First Blog Post");
      expect(res.body.blog.content).toContain("Detailed content");

      const notFound = await request(app).get("/api/blogs/999999");
      expect(notFound.status).toBe(404);

      const badId = await request(app).get("/api/blogs/abc");
      expect(badId.status).toBe(400);
    });

    it("allows only the blog author to edit or delete", async () => {
      const bobSignup = await request(app).post("/api/auth/signup").send({
        name: "Bob",
        email: "bob@example.com",
        password: "password123",
      });
      bobToken = bobSignup.body.token;

      // Unauthenticated edit/delete -> 401
      const unauthEdit = await request(app)
        .put(`/api/blogs/${createdBlogId}`)
        .send({ title: "Hacked" });
      expect(unauthEdit.status).toBe(401);

      // Non-author edit/delete -> 403
      const bobEdit = await request(app)
        .put(`/api/blogs/${createdBlogId}`)
        .set("Authorization", `Bearer ${bobToken}`)
        .send({ title: "Bob Attempted Edit" });
      expect(bobEdit.status).toBe(403);

      const bobDelete = await request(app)
        .delete(`/api/blogs/${createdBlogId}`)
        .set("Authorization", `Bearer ${bobToken}`);
      expect(bobDelete.status).toBe(403);

      // Author edit -> 200
      const aliceEdit = await request(app)
        .put(`/api/blogs/${createdBlogId}`)
        .set("Authorization", `Bearer ${aliceToken}`)
        .send({ title: "First Blog Post (Updated)" });
      expect(aliceEdit.status).toBe(200);
      expect(aliceEdit.body.blog.title).toBe("First Blog Post (Updated)");

      // Author delete -> 200
      const aliceDelete = await request(app)
        .delete(`/api/blogs/${createdBlogId}`)
        .set("Authorization", `Bearer ${aliceToken}`);
      expect(aliceDelete.status).toBe(200);

      // Verify deleted
      const afterDelete = await request(app).get(`/api/blogs/${createdBlogId}`);
      expect(afterDelete.status).toBe(404);
    });
  });
});

