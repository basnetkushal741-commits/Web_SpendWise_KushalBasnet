import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200">
      <Container className="flex flex-col items-center gap-2 py-10 text-center text-sm leading-[normal] text-slate-500 sm:flex-row sm:justify-between sm:text-left">
        <p>&copy; {year} SpendWise. All rights reserved.</p>
        <p>
          <span>Privacy</span> &middot;{" "}
          <Link to="/terms" className="hover:text-brand-700">
            Terms
          </Link>{" "}
          &middot; <a href="mailto:hello@spendwise.app" className="hover:text-brand-700">Contact</a>
        </p>
      </Container>
    </footer>
  );
}
