import Container from "../layout/Container";
import SectionHeading from "./SectionHeading";

const steps = [
  {
    title: "Create your account",
    text: "Sign up free and choose your currency and starting budget.",
  },
  {
    title: "Log your spending",
    text: "Add expenses manually or set up recurring bills once.",
  },
  {
    title: "Watch your savings grow",
    text: "Review insights weekly and adjust budgets with confidence.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 bg-slate-900 py-16 text-white sm:py-24">
      <Container>
        <SectionHeading
          dark
          title="Up and running in minutes"
          subtitle="Three simple steps to financial clarity."
        />
        <div className="grid gap-8 md:grid-cols-3 md:gap-6">
          {steps.map((step, index) => (
            <div key={step.title} className="p-2">
              <b className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-xl">
                {index + 1}
              </b>
              <h3 className="mb-2.5 text-xl leading-[normal] font-bold">{step.title}</h3>
              <p className="text-[15px] leading-6 text-slate-400">{step.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
