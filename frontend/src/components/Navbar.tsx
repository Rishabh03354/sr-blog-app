import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Feather, LogOut, Menu, PenSquare, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toast";

export function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    showToast("You have been logged out");
    navigate("/");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-amber-700" : "text-stone-600 hover:text-stone-900"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-stone-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-amber-300 shadow-xs">
            <Feather className="h-4 w-4" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-editorial text-xl font-bold tracking-tight">
              Inkwell
            </span>
            <span className="text-[10px] font-medium tracking-wider text-stone-500 uppercase">
              Blog Platform
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Explore
          </NavLink>
          {user ? (
            <>
              <NavLink
                to="/create"
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800"
              >
                <PenSquare className="h-4 w-4" />
                Write a Blog
              </NavLink>
              <div className="flex items-center gap-3 border-l border-stone-200 pl-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-semibold text-amber-900">
                    {user.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="max-w-[140px] truncate text-sm font-medium text-stone-700">
                    {user.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800"
              >
                Get started
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-100 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Explore Blogs
            </Link>
            {user ? (
              <>
                <Link
                  to="/create"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-3 py-2.5 text-sm font-medium text-white"
                >
                  <PenSquare className="h-4 w-4" />
                  Write a Blog
                </Link>
                <div className="mt-1 flex items-center justify-between border-t border-stone-100 pt-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2 border-t border-stone-100 pt-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-center text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-stone-900 px-3 py-2 text-center text-sm font-medium text-white hover:bg-stone-800"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

