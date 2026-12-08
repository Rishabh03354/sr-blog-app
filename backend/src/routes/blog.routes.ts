import { Router } from "express";
import {
  createBlog,
  deleteBlog,
  getBlogById,
  listBlogs,
  updateBlog,
} from "../controllers/blog.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// Public routes
router.get("/", listBlogs);
router.get("/:id", getBlogById);

// Authenticated routes (author checks inside controller for update/delete)
router.post("/", authenticate, createBlog);
router.put("/:id", authenticate, updateBlog);
router.delete("/:id", authenticate, deleteBlog);

export default router;

