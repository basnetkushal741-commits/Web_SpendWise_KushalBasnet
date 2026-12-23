import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import savingsGoalsImg from "../../assets/images/savings-goals.jpg";

export default function CallToAction() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="grid overflow-hidden rounded-[32px] bg-brand-600 text-white shadow-xl shadow-side/10 lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col items-start justify-center px-7 py-14 sm:px-14 lg:py-16">
            <span className="mb-4 inline-block rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-50 uppercase">
              Start saving today
            </span>
            <h2 className="mb-4 text-3xl leading-tight font-extrabold sm:text-[42px]">
              Ready to spend smarter?
            </h2>
            <p className="mb-8 max-w-lg text-lg leading-relaxed text-emerald-50">
              Join students who track expenses, upload receipts, and watch their
              savings jar grow every semester with SpendWise.
            </p>
            <Button as={Link} to="/register" variant="light">
              Get SpendWise free
            </Button>
          </div>
          <div className="relative min-h-60 overflow-hidden lg:min-h-full">
            <img
              src={savingsGoalsImg}
              alt="Glass jar filled with brass coins beside a sprouting green plant"
              className="h-full w-full object-cover object-right"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
