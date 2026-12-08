import { Link } from "react-router-dom";
import { ArrowRight, Clock } from "lucide-react";
import type { Blog } from "../types";

export function estimateReadMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateString));
}

function getExcerpt(content: string, maxLength = 175): string {
  const normalized = content.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength).trimEnd()}...`;
}

export function BlogCard({ blog }: { blog: Blog }) {
  const readMinutes = estimateReadMinutes(blog.content);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-[11px] font-semibold text-amber-900">
            {blog.author.name.slice(0, 2).toUpperCase()}
          </span>
          <span className="font-medium text-stone-800">{blog.author.name}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={blog.createdAt}>{formatDate(blog.createdAt)}</time>
        </div>

        <Link to={`/blogs/${blog.id}`} className="mt-3 block">
          <h2 className="font-editorial text-xl leading-snug font-bold text-stone-900 transition-colors group-hover:text-amber-800 sm:text-2xl">
            {blog.title}
          </h2>
        </Link>

        <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
          {getExcerpt(blog.content)}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4 text-xs">
        <span className="inline-flex items-center gap-1.5 text-stone-500">
          <Clock className="h-3.5 w-3.5" />
          {readMinutes} min read
        </span>
        <Link
          to={`/blogs/${blog.id}`}
          className="inline-flex items-center gap-1 font-semibold text-amber-800 transition-colors hover:text-amber-950"
        >
          Read article
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}

