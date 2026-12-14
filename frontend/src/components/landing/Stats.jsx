import Container from "../layout/Container";

const stats = [
  { value: "50K+", label: "Active users" },
  { value: "Rs. 12Cr", label: "Expenses tracked" },
  { value: "4.8★", label: "User rating" },
  { value: "32%", label: "Average savings boost" },
];

export default function Stats() {
  return (
    <section className="border-b border-slate-200">
      <Container className="grid grid-cols-2 gap-8 py-14 text-center lg:flex lg:justify-between">
        {stats.map((stat) => (
          <div key={stat.label}>
            <b className="block text-[40px] font-extrabold text-brand-500">
              {stat.value}
            </b>
            <span className="text-[15px] text-slate-500">{stat.label}</span>
          </div>
        ))}
      </Container>
    </section>
  );
}
