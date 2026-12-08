import type { Blog, PaginatedBlogsResponse } from "../types";
import { apiRequest } from "./client";

export interface ListBlogsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface BlogInput {
  title: string;
  content: string;
}

export function fetchBlogs(
  params: ListBlogsParams = {}
): Promise<PaginatedBlogsResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search && params.search.trim()) {
    query.set("search", params.search.trim());
  }
  const qs = query.toString();
  return apiRequest<PaginatedBlogsResponse>(`/api/blogs${qs ? `?${qs}` : ""}`);
}

export function fetchBlogById(id: number | string): Promise<{ blog: Blog }> {
  return apiRequest<{ blog: Blog }>(`/api/blogs/${id}`);
}

export function createBlog(payload: BlogInput): Promise<{ blog: Blog }> {
  return apiRequest<{ blog: Blog }>("/api/blogs", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export function updateBlog(
  id: number | string,
  payload: BlogInput
): Promise<{ blog: Blog }> {
  return apiRequest<{ blog: Blog }>(`/api/blogs/${id}`, {
    method: "PUT",
    body: payload,
    auth: true,
  });
}

export function deleteBlog(id: number | string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/blogs/${id}`, {
    method: "DELETE",
    auth: true,
  });
}

