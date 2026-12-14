import logo from "../../assets/images/logo.png";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-5.25rem)] items-start justify-center bg-brand-50 px-4 py-10 sm:items-center sm:py-16">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <img src={logo} alt="SpendWise" className="mb-6 block h-11 w-11" />
        <h1 className="text-[28px] font-extrabold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-slate-500">{subtitle}</p>
        <div className="mt-7">{children}</div>
        {footer && (
          <p className="mt-7 text-center text-sm text-slate-500">{footer}</p>
        )}
      </div>
    </div>
  );
}
