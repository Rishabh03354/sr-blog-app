import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, Edit3, Trash2 } from "lucide-react";
import { deleteBlog, fetchBlogById } from "../api/blogs";
import { estimateReadMinutes, formatDate } from "../components/BlogCard";
import { ConfirmModal } from "../components/ConfirmModal";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";
import type { Blog } from "../types";

export function BlogDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [blog, setBlog] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchBlogById(id)
      .then((res) => {
        if (!cancelled) {
          setBlog(res.blog);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setError(err.message || "Could not load blog post");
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
  }, [id]);

  const handleDelete = async () => {
    if (!blog) return;
    setIsDeleting(true);
    try {
      await deleteBlog(blog.id);
      showToast("Article deleted successfully");
      navigate("/");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete article",
        "error"
      );
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-32 rounded bg-stone-200" />
          <div className="h-10 w-5/6 rounded bg-stone-200" />
          <div className="h-5 w-48 rounded bg-stone-100" />
          <div className="mt-8 space-y-3">
            <div className="h-4 w-full rounded bg-stone-100" />
            <div className="h-4 w-full rounded bg-stone-100" />
            <div className="h-4 w-4/5 rounded bg-stone-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-editorial text-3xl font-bold text-stone-900">
          Article unavailable
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {error || "This blog post could not be found."}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all articles
        </Link>
      </div>
    );
  }

  const isAuthor = Boolean(user && user.id === blog.authorId);
  const wasUpdated =
    new Date(blog.updatedAt).getTime() - new Date(blog.createdAt).getTime() >
    60_000;
  const paragraphs = blog.content.split(/\n{2,}/).filter((p) => p.trim());

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all articles
      </Link>

      <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10">
        <header className="border-b border-stone-100 pb-6">
          <h1 className="font-editorial text-3xl leading-tight font-bold text-stone-900 sm:text-4xl">
            {blog.title}
          </h1>

          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-amber-900">
                {blog.author.name.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <p className="text-sm font-semibold text-stone-900">
                  {blog.author.name}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(blog.createdAt)}
                  </span>
                  {wasUpdated && (
                    <span>(Updated {formatDate(blog.updatedAt)})</span>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {estimateReadMinutes(blog.content)} min read
                  </span>
                </div>
              </div>
            </div>

            {isAuthor && (
              <div className="flex items-center gap-2">
                <Link
                  to={`/blogs/${blog.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-stone-800 sm:text-[17px] sm:leading-[1.8]">
          {paragraphs.map((paragraph, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete this article?"
        description={`"${blog.title}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Yes, delete article"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </article>
  );
}

