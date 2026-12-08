import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ToastProvider } from "./components/Toast";
import { AuthProvider } from "./context/AuthContext";
import { AuthPage } from "./pages/AuthPage";
import { BlogDetailPage } from "./pages/BlogDetailPage";
import { BlogListPage } from "./pages/BlogListPage";
import { CreateBlogPage } from "./pages/CreateBlogPage";
import { EditBlogPage } from "./pages/EditBlogPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<BlogListPage />} />
                <Route path="/blogs/:id" element={<BlogDetailPage />} />
                <Route
                  path="/login"
                  element={<AuthPage initialMode="login" />}
                />
                <Route
                  path="/signup"
                  element={<AuthPage initialMode="signup" />}
                />
                <Route
                  path="/create"
                  element={
                    <ProtectedRoute>
                      <CreateBlogPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/blogs/:id/edit"
                  element={
                    <ProtectedRoute>
                      <EditBlogPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <footer className="border-t border-stone-200 bg-white py-6 text-center text-xs text-stone-500">
              <div className="mx-auto max-w-5xl px-4 sm:px-6">
                Inkwell Blog Platform · Built with React, Express, Prisma &
                Tailwind CSS
              </div>
            </footer>
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

