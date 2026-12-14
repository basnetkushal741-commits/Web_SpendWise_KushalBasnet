import Container from "./Container";

// the green band at the top of every app page
export default function PageHeader({ badge, title, subtitle, actions }) {
  return (
    <section className="bg-brand-50">
      <Container className="flex flex-col gap-5 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {badge && (
            <span className="mb-3 inline-block rounded-full bg-brand-100 px-4 py-2 text-[13px] font-semibold text-brand-700">
              {badge}
            </span>
          )}
          <h1 className="text-3xl leading-[normal] font-extrabold tracking-tight sm:text-4xl">
            {title}
          </h1>
          {subtitle && <p className="mt-2 text-slate-500">{subtitle}</p>}
        </div>
        {actions && (
          <div className="flex flex-col gap-3 sm:flex-row">{actions}</div>
        )}
      </Container>
    </section>
  );
}
