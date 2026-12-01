import { Suspense, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BedDouble,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  X,
} from "lucide-react";
import { useAdminAuth } from "./useAdminAuth";
import { Loader } from "./components/Loader";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/listings", label: "Listings", icon: BedDouble },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const titles = {
  "/admin": "Dashboard",
  "/admin/listings": "Listings",
  "/admin/bookings": "Bookings",
  "/admin/messages": "Messages",
  "/admin/settings": "Settings",
};

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream">
      {menuOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-brand/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand text-cream transition-transform duration-200 lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold font-display text-lg font-black text-brand">
              N
            </span>
            <div>
              <p className="font-display text-base font-bold tracking-wide">NOBE</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-cream/50">Admin</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-full p-1.5 text-cream/70 hover:bg-white/10 lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-gold text-brand shadow-sm"
                    : "text-cream/70 hover:bg-white/5 hover:text-cream"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs text-cream/50">Signed in as</p>
          <p className="truncate text-sm font-medium text-cream">{admin?.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-cream/80 transition hover:border-gold hover:text-gold"
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-sand bg-cream/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            className="rounded-lg border border-sand p-2 text-brand lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
          <p className="font-display text-lg font-bold text-brand">{titles[pathname] || "Admin"}</p>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-sm text-muted sm:block">{admin?.email}</span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-xs font-bold uppercase text-gold">
              {admin?.email?.slice(0, 2) || "AD"}
            </span>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">
            <Suspense fallback={<Loader />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
