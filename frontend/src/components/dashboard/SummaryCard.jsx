import Card from "../ui/Card";

export default function SummaryCard({ label, value, hint }) {
  return (
    <Card className="bg-white !p-5 sm:!p-6">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 truncate text-2xl font-extrabold text-slate-900">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}
