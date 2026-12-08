import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PenSquare, Search, X } from "lucide-react";
import { fetchBlogs } from "../api/blogs";
import { BlogCard } from "../components/BlogCard";
import { Pagination } from "../components/Pagination";
import { useAuth } from "../context/AuthContext";
import type { Blog, PaginationMeta } from "../types";

const PAGE_SIZE = 6;

export function BlogListPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Math.max(1, Number(searchParams.get("page") || 1) || 1);
  const urlSearch = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchBlogs({ page: currentPage, limit: PAGE_SIZE, search: urlSearch })
      .then((data) => {
        if (!cancelled) {
          setBlogs(data.blogs);
          setPagination(data.pagination);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setError(err.message || "Failed to load blog posts");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, urlSearch]);

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (searchInput.trim()) {
      next.set("search", searchInput.trim());
    }
    next.set("page", "1");
    setSearchParams(next);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearchParams({ page: "1" });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Editorial Hero */}
      <section className="rounded-3xl border border-stone-200 bg-white px-6 py-8 shadow-xs sm:px-10 sm:py-11">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold tracking-wide text-amber-900">
              Community Publications
            </span>
            <h1 className="font-editorial mt-3 text-3xl leading-tight font-bold tracking-tight text-stone-900 sm:text-4xl">
              Stories, engineering notes, and thoughtful essays.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-stone-600">
              Read articles published by developers and writers across the
              community—or sign in to share your own perspective.
            </p>
          </div>
          <div className="shrink-0">
            <Link
              to={user ? "/create" : "/signup"}
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-stone-800"
            >
              <PenSquare className="h-4 w-4" />
              {user ? "Write an Article" : "Start Writing"}
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-7 flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles by title or content..."
              aria-label="Search blog posts"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2.5 pr-10 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-600/20 focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100"
          >
            Search
          </button>
        </form>
      </section>

      {/* Active filter notice */}
      {urlSearch && (
        <div className="mt-6 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950">
          <span>
            Showing results for{" "}
            <strong className="font-semibold">"{urlSearch}"</strong>
          </span>
          <button
            type="button"
            onClick={clearSearch}
            className="font-medium text-amber-800 underline hover:text-amber-950"
          >
            Reset
          </button>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-sm font-medium text-rose-800">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl border border-stone-200 bg-white p-6"
            >
              <div className="h-4 w-32 rounded bg-stone-200" />
              <div className="mt-4 h-6 w-3/4 rounded bg-stone-200" />
              <div className="mt-3 h-4 w-full rounded bg-stone-100" />
              <div className="mt-2 h-4 w-5/6 rounded bg-stone-100" />
            </div>
          ))}
        </div>
      )}

      {/* Blog Grid */}
      {!isLoading && !error && blogs.length > 0 && (
        <>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {blogs.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
          {pagination && (
            <Pagination
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      {/* Empty State */}
      {!isLoading && !error && blogs.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <h2 className="font-editorial text-2xl font-bold text-stone-900">
            {urlSearch ? "No matching articles found" : "No articles published yet"}
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            {urlSearch
              ? "Try a different keyword or clear the search filter."
              : "Be the first author to publish a story on Inkwell."}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {urlSearch ? (
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
              >
                Clear search
              </button>
            ) : (
              <Link
                to={user ? "/create" : "/signup"}
                className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
              >
                {user ? "Write first article" : "Sign up to write"}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

