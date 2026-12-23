import { useState } from "react";
import { Link } from "react-router-dom";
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

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const appHome = isAdmin ? "/admin" : "/dashboard";

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur">
      <Container className="flex h-21 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <a key={link.label} href={link.href} className="text-[15px] text-slate-600 hover:text-brand-700">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Button as={Link} to={appHome}>
              Go to dashboard
            </Button>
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
            {links.map((link) => (
              <a key={link.label} href={link.href} onClick={closeMenu} className="rounded-lg px-3 py-3 text-base text-slate-700 hover:bg-slate-100">
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <Button as={Link} to={appHome} onClick={closeMenu}>
                  Go to dashboard
                </Button>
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
