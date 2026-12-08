export interface User {
  id: number;
  name: string;
  email: string;
  createdAt?: string;
}

export interface Author {
  id: number;
  name: string;
  email: string;
}

export interface Blog {
  id: number;
  title: string;
  content: string;
  authorId: number;
  createdAt: string;
  updatedAt: string;
  author: Author;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedBlogsResponse {
  blogs: Blog[];
  pagination: PaginationMeta;
}

export interface AuthResponse {
  token: string;
  user: User;
}

