import { Link } from "react-router-dom";
import { Feather, Github, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Footer() {
  const { user } = useAuth();

  return (
    <footer className="mt-12 border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-stone-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-amber-300">
                <Feather className="h-4 w-4" />
              </span>
              <span className="font-editorial text-lg font-bold">Inkwell</span>
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-stone-600">
              A simple, responsive blogging app where anyone can browse posts
              and signed-in authors can write, edit, and manage their articles.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-stone-900 uppercase">
              Pages
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-stone-600">
              <li>
                <Link to="/" className="hover:text-stone-900 hover:underline">
                  All Posts
                </Link>
              </li>
              <li>
                <Link
                  to={user ? "/create" : "/login"}
                  className="hover:text-stone-900 hover:underline"
                >
                  Write a Blog
                </Link>
              </li>
              {!user && (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="hover:text-stone-900 hover:underline"
                    >
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/signup"
                      className="hover:text-stone-900 hover:underline"
                    >
                      Sign up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Developer / Contact */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-stone-900 uppercase">
              Developer
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-stone-600">
              <li className="font-medium text-stone-800">Rishabh Batwara</li>
              <li>
                <a
                  href="mailto:khandelwalrishu33@gmail.com"
                  className="inline-flex items-center gap-1.5 hover:text-stone-900 hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 text-stone-400" />
                  khandelwalrishu33@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Rishabh03354/sr-blog-app"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-stone-900 hover:underline"
                >
                  <Github className="h-3.5 w-3.5 text-stone-400" />
                  github.com/Rishabh03354/sr-blog-app
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-stone-100 pt-6 text-xs text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Rishabh Batwara</p>
          <p>React · Express · Prisma · PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
