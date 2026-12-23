import { Link } from "react-router-dom";
import logo from "../../assets/images/logo.png";

// tone="light" is for dark backgrounds (sidebar and auth panel)
export default function Logo({ tone = "dark", size = "md", to = "/" }) {
  const text = tone === "light" ? "text-white" : "text-ink";
  const sizes =
    size === "lg" ? "text-[34px] gap-3" : "text-[22px] gap-2.5";
  const image = size === "lg" ? "h-11 w-11" : "h-9 w-9";
  return (
    <Link to={to} className={`flex items-center font-bold ${text} ${sizes}`}>
      <img src={logo} alt="" className={`block ${image}`} />
      SpendWise
    </Link>
  );
}
