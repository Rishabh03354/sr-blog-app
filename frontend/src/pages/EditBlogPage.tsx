import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { fetchBlogById, updateBlog } from "../api/blogs";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";

export function EditBlogPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [authorId, setAuthorId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setIsLoading(true);

    fetchBlogById(id)
      .then(({ blog }) => {
        if (!cancelled) {
          setTitle(blog.title);
          setContent(blog.content);
          setAuthorId(blog.authorId);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setLoadError(err.message || "Failed to load article");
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSubmitError(null);

    if (title.trim().length < 3) {
      setSubmitError("Title must be at least 3 characters long.");
      return;
    }
    if (content.trim().length < 10) {
      setSubmitError("Content must be at least 10 characters long.");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateBlog(id, {
        title: title.trim(),
        content: content.trim(),
      });
      showToast("Article updated successfully!");
      navigate(`/blogs/${id}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to update article"
      );
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="h-64 animate-pulse rounded-3xl border border-stone-200 bg-white" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-editorial text-2xl font-bold text-stone-900">
          Cannot load article
        </h1>
        <p className="mt-2 text-sm text-stone-600">{loadError}</p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white"
        >
          Back to articles
        </Link>
      </div>
    );
  }

  if (user && authorId !== null && user.id !== authorId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-editorial text-2xl font-bold text-stone-900">
          Permission denied
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Only the original author can edit this article.
        </p>
        <Link
          to={`/blogs/${id}`}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white"
        >
          Return to article
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to={`/blogs/${id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to article
      </Link>

      <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10">
        <h1 className="font-editorial text-3xl font-bold text-stone-900">
          Edit article
        </h1>

        {submitError && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="edit-title"
              className="block text-sm font-semibold text-stone-800"
            >
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-base text-stone-900 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-600/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-content"
              className="block text-sm font-semibold text-stone-800"
            >
              Content
            </label>
            <textarea
              id="edit-content"
              required
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-base leading-relaxed text-stone-900 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-600/20 focus:outline-none"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Link
              to={`/blogs/${id}`}
              className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-center text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

