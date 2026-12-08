import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-semibold tracking-wider text-amber-800 uppercase">
        404
      </p>
      <h1 className="font-editorial mt-2 text-3xl font-bold text-stone-900 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-stone-600">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
      >
        Go to homepage
      </Link>
    </div>
  );
}

