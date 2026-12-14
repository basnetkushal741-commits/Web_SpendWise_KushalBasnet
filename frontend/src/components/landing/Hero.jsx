import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import BrowserMockup from "./BrowserMockup";

export default function Hero() {
  return (
    <section className="bg-brand-50">
      <Container className="flex flex-col items-center justify-between gap-12 py-16 lg:flex-row lg:pt-16 lg:pb-24">
        <div className="max-w-150">
          <span className="mb-6 inline-block rounded-full bg-brand-100 px-4 py-2 text-[13px] font-semibold text-brand-700">
            Free web expense tracker
          </span>
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-[60px] lg:leading-[68px] lg:tracking-[-1.5px]">
            Take control of every <span className="text-brand-500">rupee</span>{" "}
            you spend
          </h1>
          <p className="mt-6 mb-9 text-lg leading-[30px] text-slate-600 sm:text-[19px]">
            SpendWise tracks your expenses, sets budgets and shows where your
            money goes, so you can save more without the spreadsheets.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Button as={Link} to="/register">
              Get started free
            </Button>
            <Button as="a" href="/#how" variant="outline">
              See how it works
            </Button>
          </div>
          <p className="mt-5 text-sm text-slate-500">
            Works in any browser &middot; No download needed
          </p>
        </div>
        <BrowserMockup />
      </Container>
    </section>
  );
}
