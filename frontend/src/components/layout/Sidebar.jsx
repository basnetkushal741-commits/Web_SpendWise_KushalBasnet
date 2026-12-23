import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  List,
  LogOut,
  PlusCircle,
  Tag,
  Target,
  User,
  Users,
  Wallet,
} from "lucide-react";
import Logo from "./Logo";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";

const userLinks = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Add Expense", to: "/expenses/new", icon: PlusCircle },
  { label: "All Expenses", to: "/expenses", icon: List },
  { label: "Budget", to: "/budget", icon: Wallet },
  { label: "Goals", to: "/goals", icon: Target },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Guides", to: "/guides", icon: BookOpen },
  { label: "Profile", to: "/profile", icon: User },
];

const adminLinks = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "Manage Users", to: "/admin/users", icon: Users },
  { label: "All Expenses", to: "/admin/expenses", icon: List },
  { label: "All Goals", to: "/admin/goals", icon: Target },
  { label: "Manage Categories", to: "/admin/categories", icon: Tag },
  { label: "Manage Guides", to: "/admin/guides", icon: BookOpen },
];

// the expense detail and edit pages belong to "All Expenses"
function isActiveLink(link, pathname) {
  if (link.to === "/expenses") {
    return pathname === "/expenses" || /^\/expenses\/\d+/.test(pathname);
  }
  return pathname === link.to;
}

export default function Sidebar({ onNavigate }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const links = isAdmin ? adminLinks : userLinks;

  async function handleLogout() {
    await logout();
    onNavigate?.();
    navigate("/login");
  }

  const itemClass = (active) =>
    `flex min-h-11 items-center gap-3.5 rounded-lg px-4 text-[15px] font-medium transition-colors ${
      active
        ? "bg-brand-500 text-white"
        : "text-side-text hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div className="flex h-full flex-col bg-side px-4 py-6">
      {isAdmin ? (
        <NavLink
          to="/profile"
          onClick={onNavigate}
          className="mb-8 flex items-center gap-3 px-2 text-white"
        >
          <Avatar user={user} size="lg" />
          <span className="flex-1 truncate text-lg font-bold">Admin</span>
          <ChevronDown size={18} aria-hidden="true" />
        </NavLink>
      ) : (
        <div className="mb-8 px-1">
          <Logo tone="light" to="/dashboard" />
        </div>
      )}

      <nav className="flex flex-1 flex-col gap-1.5" aria-label="Main">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end
              onClick={onNavigate}
              className={() => itemClass(isActiveLink(link, pathname))}
            >
              <Icon size={19} aria-hidden="true" />
              {link.label}
            </NavLink>
          );
        })}
        <button type="button" onClick={handleLogout} className={`${itemClass(false)} w-full`}>
          <LogOut size={19} aria-hidden="true" />
          Logout
        </button>
      </nav>
    </div>
  );
}
