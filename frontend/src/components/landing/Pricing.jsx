import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import SectionHeading from "./SectionHeading";

const plans = [
  {
    name: "Free",
    price: "Rs. 0",
    features: ["Unlimited expenses", "5 budgets", "Basic reports"],
    button: "Start free",
  },
  {
    name: "Pro",
    price: "Rs. 499/mo",
    features: ["Unlimited budgets", "Advanced insights", "Export to CSV"],
    button: "Go Pro",
    featured: true,
  },
  {
    name: "Family",
    price: "Rs. 999/mo",
    features: ["Up to 5 members", "Shared budgets", "Priority support"],
    button: "Choose Family",
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-20 py-16 sm:py-24">
      <Container>
        <SectionHeading
          title="Simple, honest pricing"
          subtitle="Start free. Upgrade when you are ready."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-3xl border p-8 text-center ${
                plan.featured
                  ? "border-brand-500 bg-brand-500 text-white"
                  : "border-slate-200 bg-white"
              }`}
            >
              <h3 className="text-xl leading-[normal] font-bold">{plan.name}</h3>
              <b className="my-3.5 mb-5 block text-[44px]">{plan.price}</b>
              <ul
                className={`mb-[26px] text-[15px] leading-[34px] ${
                  plan.featured ? "text-emerald-50" : "text-slate-500"
                }`}
              >
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Button
                as={Link}
                to="/register"
                variant={plan.featured ? "light" : "outline"}
              >
                {plan.button}
              </Button>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}