import { Link } from "react-router-dom";
import Container from "../components/layout/Container";

const sections = [
  {
    title: "Acceptance of terms",
    text: "By creating an account or using SpendWise, you agree to these Terms and Conditions. If you do not agree, please do not use the service.",
  },
  {
    title: "Your account",
    text: "You must give accurate information when you register. You are responsible for keeping your password safe and for everything that happens under your account. Tell us right away if you think someone else has used it.",
  },
  {
    title: "Using SpendWise",
    text: "SpendWise helps you record expenses, set budgets and see where your money goes. You agree to use it only for lawful personal purposes, and not to try to break, overload or gain unauthorised access to the service or to other users' data.",
  },
  {
    title: "Your data and privacy",
    text: "The expenses and details you add belong to you. We store them to run the service, we hash your password so it is never saved as plain text, and we do not sell your personal data. We keep your login session in a secure cookie.",
  },
  {
    title: "Not financial advice",
    text: "SpendWise shows information based on what you enter. It is a tracking tool and does not give financial, tax or investment advice. Please make your own money decisions.",
  },
  {
    title: "Free to use",
    text: "SpendWise is free to use. If we ever add paid features, we will tell you first and they will never be forced on you.",
  },
  {
    title: "Availability",
    text: "We work to keep SpendWise running, but we cannot promise that it will always be available or free of errors. We may update, change or pause features from time to time.",
  },
  {
    title: "Ending your account",
    text: "You can stop using SpendWise and ask us to delete your account at any time. We may suspend accounts that break these terms.",
  },
  {
    title: "Changes to these terms",
    text: "We may update these terms. If we make an important change, we will tell you. Using SpendWise after a change means you accept the new terms.",
  },
  {
    title: "Contact us",
    text: "Questions about these terms? Write to hello@spendwise.app.",
  },
];

export default function Terms() {
  return (
    <>
      <section className="bg-brand-50">
        <Container className="py-14 text-center sm:py-20">
          <span className="mb-5 inline-block rounded-full bg-brand-100 px-4 py-2 text-[13px] font-semibold text-brand-700">
            Legal
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Terms and Conditions
          </h1>
          <p className="mt-4 text-slate-500">Last updated: December 2026</p>
        </Container>
      </section>
      <section className="py-14 sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl">
            <ol className="flex flex-col gap-8">
              {sections.map((section, index) => (
                <li key={section.title} className="flex gap-4">
                  <b className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    {index + 1}
                  </b>
                  <div>
                    <h2 className="text-xl font-bold">{section.title}</h2>
                    <p className="mt-2 leading-7 text-slate-600">
                      {section.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-14 text-center">
              <Link
                to="/register"
                className="font-semibold text-brand-700 hover:underline"
              >
                Back to create account
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
