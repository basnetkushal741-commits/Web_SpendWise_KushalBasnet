import Container from "../layout/Container";
import SectionHeading from "./SectionHeading";
import guidesHeroImg from "../../assets/images/guides-hero.jpg";

const steps = [
  {
    title: "Create your account",
    text: "Sign up free with your profile photo and set up your monthly budget categories.",
  },
  {
    title: "Log your spending",
    text: "Add expenses manually, attach receipt images or PDFs, and track savings goals.",
  },
  {
    title: "Review clear guides & insights",
    text: "Check weekly charts, browse student PDF guides, and adjust budgets with confidence.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 bg-side py-16 text-white sm:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <SectionHeading
              dark
              title="Up and running in minutes"
              subtitle="Three simple steps to calmer daily finances."
            />
            <div className="flex flex-col gap-7">
              {steps.map((step, index) => (
                <div key={step.title} className="flex items-start gap-5">
                  <b className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-lg">
                    {index + 1}
                  </b>
                  <div>
                    <h3 className="text-xl leading-normal font-bold">{step.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-6 text-side-text">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-[28px] border border-white/15 bg-white/5 p-3 shadow-2xl">
            <img
              src={guidesHeroImg}
              alt="Minimalist budgeting guidebooks and worksheets on a bright oak desk"
              className="aspect-[16/11] w-full rounded-[20px] object-cover object-right"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
