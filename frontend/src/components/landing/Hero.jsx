import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import heroDeskImg from "../../assets/images/hero-desk.jpg";

export default function Hero() {
  return (
    <section className="overflow-hidden bg-brand-50">
      <Container className="grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20 xl:py-24">
        <div className="max-w-2xl">
          <span className="mb-6 inline-block rounded-full bg-brand-100 px-4 py-2 text-[13px] font-semibold text-brand-700">
            Free web expense tracker
          </span>
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl xl:text-[62px] xl:leading-[70px] xl:tracking-[-1.5px]">
            Take control of every <span className="text-brand-500">rupee</span>{" "}
            you spend
          </h1>
          <p className="mt-6 mb-9 text-lg leading-[30px] text-slate-600 sm:text-[19px]">
            SpendWise tracks your expenses, sets monthly budgets, attaches
            receipts, and keeps savings goals in view — without the
            spreadsheets.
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

        {/* creative editorial photo composition with a compact balance snapshot */}
        <div className="relative mx-auto w-full max-w-2xl lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -right-4 -bottom-4 hidden h-full w-full rounded-[32px] bg-brand-200/70 sm:block"
          />
          <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-2xl shadow-side/15">
            <img
              src={heroDeskImg}
              alt="Sunlit study desk with a forest-green budget notebook, clipped receipts, tan wallet, and masala tea"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <p className="text-xs font-medium text-muted">Monthly budget left</p>
                <p className="text-xl font-extrabold text-brand-700 sm:text-2xl">
                  Rs. 14,520
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs font-medium text-muted">Saved this month</p>
                  <p className="text-sm font-bold text-ink">Rs. 6,200</p>
                </div>
                <span className="rounded-full bg-brand-100 px-3 py-1.5 text-xs font-bold text-brand-700">
                  On track
                </span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
