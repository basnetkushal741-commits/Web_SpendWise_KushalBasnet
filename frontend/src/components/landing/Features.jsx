import Container from "../layout/Container";
import Card from "../ui/Card";
import SectionHeading from "./SectionHeading";

const features = [
  {
    title: "Quick expense logging",
    description:
      "Add a purchase in two clicks with smart categories and recurring entries.",
    color: "#D1FAE5",
  },
  {
    title: "Budgets that adapt",
    description:
      "Set monthly limits per category and get nudged before you overspend.",
    color: "#DBEAFE",
  },
  {
    title: "Clear insights",
    description:
      "Charts and trends reveal exactly where your money goes each month.",
    color: "#FEF3C7",
  },
  {
    title: "Goals and savings",
    description: "Track progress toward trips, gadgets or an emergency fund.",
    color: "#FCE7F3",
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
                className="mb-[22px] block h-[52px] w-[52px] rounded-2xl"
                style={{ background: feature.color }}
              />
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
