import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import { AppError } from "../utils/errors.js";
import {
  createBlogSchema,
  idParamSchema,
  paginationQuerySchema,
  updateBlogSchema,
} from "../utils/validation.js";

const blogSelect = {
  id: true,
  title: true,
  content: true,
  authorId: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} as const;

export async function listBlogs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { page, limit, search } = paginationQuerySchema.parse(req.query);

    const where = search
      ? {
          OR: [
            { title: { contains: search } },
            { content: { contains: search } },
          ],
        }
      : {};

    const [total, blogs] = await Promise.all([
      prisma.blog.count({ where }),
      prisma.blog.findMany({
        where,
        select: blogSelect,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.status(200).json({
      blogs,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getBlogById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = idParamSchema.parse(req.params);

    const blog = await prisma.blog.findUnique({
      where: { id },
      select: blogSelect,
    });

    if (!blog) {
      throw new AppError("Blog post not found", 404);
    }

    res.status(200).json({ blog });
  } catch (err) {
    next(err);
  }
}

export async function createBlog(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const { title, content } = createBlogSchema.parse(req.body);

    const blog = await prisma.blog.create({
      data: {
        title,
        content,
        authorId: req.user.id,
      },
      select: blogSelect,
    });

    res.status(201).json({ blog });
  } catch (err) {
    next(err);
  }
}

export async function updateBlog(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const { id } = idParamSchema.parse(req.params);
    const updates = updateBlogSchema.parse(req.body);

    const existing = await prisma.blog.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });

    if (!existing) {
      throw new AppError("Blog post not found", 404);
    }

    if (existing.authorId !== req.user.id) {
      throw new AppError("You can only edit your own blog posts", 403);
    }

    const blog = await prisma.blog.update({
      where: { id },
      data: updates,
      select: blogSelect,
    });

    res.status(200).json({ blog });
  } catch (err) {
    next(err);
  }
}

export async function deleteBlog(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const { id } = idParamSchema.parse(req.params);

    const existing = await prisma.blog.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });

    if (!existing) {
      throw new AppError("Blog post not found", 404);
    }

    if (existing.authorId !== req.user.id) {
      throw new AppError("You can only delete your own blog posts", 403);
    }

    await prisma.blog.delete({ where: { id } });

    res.status(200).json({ message: "Blog post deleted successfully" });
  } catch (err) {
    next(err);
  }
}

