import Logo from "./Logo";
import heroDeskImg from "../../assets/images/hero-desk.jpg";

// login and register: dark green brand panel layered over editorial photography,
// form on the right. On phones the panel becomes a short header above the form.
export default function AuthLayout({ panel, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      <aside className="relative overflow-hidden bg-side px-6 py-8 text-white sm:px-10 lg:flex lg:w-[44%] lg:min-w-[420px] lg:flex-col lg:justify-center lg:px-14 lg:py-12 xl:px-20">
        <img
          src={heroDeskImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover opacity-35 lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-b from-side/90 via-side/80 to-side/95 lg:block"
        />
        <div className="relative z-10">
          <Logo tone="light" size="lg" />
          {panel}
        </div>
      </aside>
      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-[400px] sm:max-w-md xl:max-w-lg">{children}</div>
      </main>
    </div>
  );
}
