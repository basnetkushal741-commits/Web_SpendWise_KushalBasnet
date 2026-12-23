import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, Lock, Mail } from "lucide-react";
import AuthLayout from "../components/layout/AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { validateLogin } from "../utils/validators";

const points = ["Track your spending", "Set monthly budgets", "Get insights & stay in control"];

function BrandPanel() {
  return (
    <div className="hidden lg:block">
      <p className="mt-4 text-lg font-medium text-[#4ade80]">Track Today, Save Tomorrow!</p>
      <p className="mt-10 max-w-sm text-[22px] leading-snug font-medium">
        A smart expense tracker built for students.
      </p>
      <ul className="mt-8 flex flex-col gap-4">
        {points.map((point) => (
          <li key={point} className="flex items-center gap-3 text-[15px] text-side-text">
            <CheckCircle2 size={20} className="fill-brand-500 text-side" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
      <p className="mt-14 border-t border-white/15 pt-6 text-sm leading-relaxed text-side-text">
        Keep receipts, budgets, and savings goals in one quiet, organized place.
      </p>
    </div>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");
    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login(form);
      // after login the user lands on the home page and opens other pages by clicking
      navigate("/", { replace: true });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout panel={<BrandPanel />}>
      <h1 className="text-center text-[32px] font-bold tracking-tight">Welcome Back!</h1>
      <p className="mt-1 text-center text-[15px] text-muted">Log in to your account</p>
      <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-4">
        <Alert type="success">{location.state?.registered && "Account created. Log in to continue."}</Alert>
        <Alert>{serverError}</Alert>
        <Input
          id="email"
          name="email"
          type="email"
          icon={Mail}
          placeholder="Email address"
          autoComplete="email"
          aria-label="Email address"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <Input
          id="password"
          name="password"
          type="password"
          icon={Lock}
          placeholder="Password"
          autoComplete="current-password"
          aria-label="Password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" disabled={submitting} className="mt-2 w-full">
          {submitting ? "Logging in..." : "Log In"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link to="/register" className="font-semibold text-brand-600 hover:underline">
          Register
        </Link>
      </p>
    </AuthLayout>
  );
}