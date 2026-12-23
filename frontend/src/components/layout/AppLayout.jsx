import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Sidebar from "./Sidebar";
import Logo from "./Logo";
import CategoriesProvider from "../../context/CategoriesProvider";

// every page after login: dark sidebar on the left, page content on the right.
// On phones the sidebar slides in from the left.
export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <CategoriesProvider>
      <div className="min-h-screen bg-page text-ink">
        {/* desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
          <Sidebar />
        </aside>

        {/* phone top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between bg-side px-4 lg:hidden">
          <Logo tone="light" to="/dashboard" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10"
          >
            <Menu size={24} />
          </button>
        </header>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-64 max-w-[85vw]">
              <Sidebar onNavigate={() => setOpen(false)} />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="absolute top-4 right-3 flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </aside>
          </div>
        )}

        {/* the content grows with the screen: padding steps up and the
            cards stretch, with a very wide limit so text lines stay readable */}
        <main className="lg:pl-60">
          <div className="mx-auto w-full max-w-[1920px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-12 2xl:px-14">
            <Outlet />
          </div>
        </main>
      </div>
    </CategoriesProvider>
  );
}
