const bars = [40, 65, 50, 90, 55, 70, 35];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const rows = [
  { label: "Groceries", amount: "-Rs. 2,450", color: "#FDE68A" },
  { label: "Transport", amount: "-Rs. 180", color: "#BFDBFE" },
  { label: "Dining out", amount: "-Rs. 1,250", color: "#FBCFE8" },
  { label: "Salary", amount: "+Rs. 65,000", color: "#A7F3D0", income: true },
];

export default function BrowserMockup() {
  return (
    <div className="w-full max-w-130 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
      {/* browser top bar */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-100 px-4 py-3">
        <div className="flex gap-1.5">
          <i className="block h-3 w-3 rounded-full bg-red-300" />
          <i className="block h-3 w-3 rounded-full bg-amber-300" />
          <i className="block h-3 w-3 rounded-full bg-green-300" />
        </div>
        <div className="flex-1 truncate rounded-lg bg-white px-3 py-1 text-xs text-slate-500">
          spendwise.com/dashboard
        </div>
      </div>

      {/* page content */}
      <div className="flex flex-col gap-4 p-5">
        <div className="grid grid-cols-5 gap-3">
          <div className="col-span-3 rounded-[20px] bg-brand-500 p-4 text-white">
            <small className="text-xs opacity-85">Total balance</small>
            <b className="mt-1 block text-[26px]">Rs. 84,520</b>
          </div>
          <div className="col-span-2 flex flex-col justify-center rounded-[20px] bg-slate-50 p-3 sm:p-4">
            <small className="text-xs text-slate-500">Spent this month</small>
            <b className="mt-1 block text-base whitespace-nowrap sm:text-lg">Rs. 12,430</b>
          </div>
        </div>

        <div>
          <div className="flex h-[90px] items-end gap-2.5">
            {bars.map((h, i) => (
              <i
                key={days[i]}
                className={`block flex-1 rounded-md ${
                  i === 3 ? "bg-brand-500" : "bg-brand-200"
                }`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="mt-1.5 flex gap-2.5 text-[11px] text-slate-400">
            {days.map((d) => (
              <span key={d} className="flex-1 text-center">
                {d}
              </span>
            ))}
          </div>
        </div>

        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between rounded-[14px] bg-slate-50 px-3.5 py-2.5 text-[13px]"
          >
            <span className="flex items-center gap-2.5">
              <i
                className="block h-8 w-8 rounded-[10px]"
                style={{ background: row.color }}
              />
              {row.label}
            </span>
            <b className={row.income ? "text-emerald-600" : ""}>{row.amount}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
