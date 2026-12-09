export default function SectionHeading({ title, subtitle, dark = false }) {
  return (
    <>
      <h2
        className={`text-center text-3xl leading-[normal] font-extrabold tracking-[-1px] sm:text-[40px] ${
          dark ? "text-white" : ""
        }`}
      >
        {title}
      </h2>
      <p
        className={`mt-3.5 mb-14 text-center text-lg leading-[normal] ${
          dark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        {subtitle}
      </p>
    </>
  );
}
