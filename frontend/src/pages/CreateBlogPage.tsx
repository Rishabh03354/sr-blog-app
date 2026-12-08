import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { createBlog } from "../api/blogs";
import { useToast } from "../components/Toast";

export function CreateBlogPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters long.");
      return;
    }
    if (content.trim().length < 10) {
      setError("Content must be at least 10 characters long.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { blog } = await createBlog({
        title: title.trim(),
        content: content.trim(),
      });
      showToast("Article published successfully!");
      navigate(`/blogs/${blog.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to publish article"
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to articles
      </Link>

      <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10">
        <h1 className="font-editorial text-3xl font-bold text-stone-900">
          Write a new article
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Once published, your post will be publicly readable by everyone.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="blog-title"
              className="block text-sm font-semibold text-stone-800"
            >
              Title
            </label>
            <input
              id="blog-title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your article a clear, compelling title"
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-base text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-600/20 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="blog-content"
                className="block text-sm font-semibold text-stone-800"
              >
                Content
              </label>
              <span className="text-xs text-stone-400">
                {content.trim().length} characters
              </span>
            </div>
            <textarea
              id="blog-content"
              required
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your article here... Separate paragraphs with a blank line."
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-base leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-600/20 focus:outline-none"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Link
              to="/"
              className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-center text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? "Publishing..." : "Publish Article"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

