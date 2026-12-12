import { Link } from "react-router-dom";
import logo from "../../assets/images/logo.png";

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-[22px] font-bold">
      <img src={logo} alt="" className="block h-9 w-9" />
      SpendWise
    </Link>
  );
}
