import { PlusCircle, Wallet, BarChart3, Target } from "lucide-react";
import Container from "../layout/Container";
import Card from "../ui/Card";
import SectionHeading from "./SectionHeading";

const features = [
  {
    title: "Quick expense logging",
    icon: PlusCircle,
    ink: "#17874a",
    description:
      "Add a purchase in two clicks with smart categories and recurring entries.",
    color: "#ddf4e4",
  },
  {
    title: "Budgets that adapt",
    icon: Wallet,
    ink: "#2d5fbf",
    description:
      "Set monthly limits per category and get nudged before you overspend.",
    color: "#e3eefb",
  },
  {
    title: "Clear insights",
    icon: BarChart3,
    ink: "#e07b1f",
    description:
      "Charts and trends reveal exactly where your money goes each month.",
    color: "#fdebd3",
  },
  {
    title: "Goals and savings",
    icon: Target,
    ink: "#e5484d",
    description: "Track progress toward trips, gadgets or an emergency fund.",
    color: "#fde4e5",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-16 sm:py-24">
      <Container>
        <SectionHeading
          title="Everything you need to manage money"
          subtitle="Simple tools that make budgeting a habit, not a chore."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title}>
              <i
                className="mb-[22px] flex h-[52px] w-[52px] items-center justify-center rounded-2xl"
                style={{ background: feature.color, color: feature.ink }}
              >
                <feature.icon size={26} />
              </i>
              <h3 className="mb-2.5 text-xl leading-[normal] font-bold">{feature.title}</h3>
              <p className="text-[15px] leading-6 text-slate-500">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
