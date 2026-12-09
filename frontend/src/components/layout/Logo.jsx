import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-[22px] font-bold">
      <span className="block h-[34px] w-[34px] rounded-[10px] bg-brand-500" />
      SpendWise
    </Link>
  );
}
