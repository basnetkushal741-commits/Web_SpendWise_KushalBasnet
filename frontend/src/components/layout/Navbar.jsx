import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Container from "./Container";
import Logo from "./Logo";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

// plain <a href="/#..."> so the links also work when you are on /login or /terms
const links = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
  { label: "FAQ", href: "/#contact" },
];

// links for logged-in users
const appLinks = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Expenses", to: "/expenses" },
  { label: "Add expense", to: "/expenses/new" },
];

function appLinkClass({ isActive }) {
  return `text-[15px] ${
    isActive ? "font-semibold text-brand-700" : "text-slate-600 hover:text-brand-700"
  }`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    closeMenu();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur">
      <Container className="flex h-21 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-9 md:flex">
          {user ? (
            <>
              {[...appLinks, ...(isAdmin ? [{ label: "Users", to: "/admin/users" }] : [])].map(
                (link) => (
                  <NavLink key={link.to} to={link.to} end className={appLinkClass}>
                    {link.label}
                  </NavLink>
                ),
              )}
            </>
          ) : (
            links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-[15px] text-slate-600 hover:text-brand-700"
              >
                {link.label}
              </a>
            ))
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-40 truncate text-sm text-slate-600">Hi, {user.name}</span>
              {isAdmin && (
                <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                  Admin
                </span>
              )}
              <Button variant="outline" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log in
              </Button>
              <Button as={Link} to="/register">
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-4 font-semibold text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {user
              ? [...appLinks, ...(isAdmin ? [{ label: "Users", to: "/admin/users" }] : [])].map(
                  (link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={closeMenu}
                      className="rounded-lg px-3 py-3 text-base text-slate-700 hover:bg-slate-100"
                    >
                      {link.label}
                    </Link>
                  ),
                )
              : links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-3 text-base text-slate-700 hover:bg-slate-100"
                  >
                    {link.label}
                  </a>
                ))}
            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <>
                  <p className="px-3 text-sm text-slate-600">
                    Signed in as {user.name}
                  </p>
                  <Button onClick={handleLogout}>Log out</Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Log in
                  </Button>
                  <Button as={Link} to="/register" onClick={closeMenu}>
                    Get started
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
