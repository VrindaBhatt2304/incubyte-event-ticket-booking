import { Link, NavLink, useNavigate } from "react-router-dom";
import { Ticket, CalendarDays, LogOut, Shield, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Layout({ children }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-black tracking-tight"
          >
            <span className="rounded-xl bg-indigo-600 p-2 text-white">
              <Ticket size={20} />
            </span>
            gatherly<span className="text-indigo-600">.</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-500 sm:flex">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? "text-indigo-600" : "hover:text-slate-900"
              }
            >
              Explore Events
            </NavLink>
            {user && (
              <NavLink
                to="/bookings"
                className={({ isActive }) =>
                  isActive ? "text-indigo-600" : "hover:text-slate-900"
                }
              >
                My Bookings
              </NavLink>
            )}
            {user?.role === "admin" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  isActive ? "text-indigo-600" : "hover:text-slate-900"
                }
              >
                Admin
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden text-sm font-semibold text-slate-600 md:block">
                  Hi, {user.name.split(" ")[0]}
                </span>
                <button
                  aria-label="Log out"
                  onClick={() => {
                    signOut();
                    navigate("/");
                  }}
                  className="rounded-xl border border-slate-200 p-2.5 hover:bg-slate-50"
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-600"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      {children}
      <footer className="mt-20 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-slate-500 md:px-10">
          <span className="font-bold text-slate-700">gatherly.</span>
          <span>Make memories. Book experiences.</span>
          <span>© {new Date().getFullYear()} Gatherly</span>
        </div>
      </footer>
    </div>
  );
}
