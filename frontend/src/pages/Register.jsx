import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera, CheckCircle2, Lock, Mail, User } from "lucide-react";
import AuthLayout from "../components/layout/AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { checkImageFile, validateRegister } from "../utils/validators";

function BrandPanel() {
  return (
    <div className="hidden lg:block">
      <h2 className="mt-8 text-[28px] leading-snug font-semibold">
        Create your account
      </h2>
      <p className="mt-3 max-w-sm text-[17px] leading-relaxed text-side-text">
        Start your journey to calmer, better financial habits!
      </p>
      <ul className="mt-8 flex flex-col gap-3.5 text-[15px] text-side-text">
        <li className="flex items-center gap-3">
          <CheckCircle2 size={19} className="shrink-0 fill-brand-500 text-side" aria-hidden="true" />
          Upload a profile photo to personalize your account
        </li>
        <li className="flex items-center gap-3">
          <CheckCircle2 size={19} className="shrink-0 fill-brand-500 text-side" aria-hidden="true" />
          Attach image or PDF receipts to any expense
        </li>
        <li className="flex items-center gap-3">
          <CheckCircle2 size={19} className="shrink-0 fill-brand-500 text-side" aria-hidden="true" />
          Download budgeting guides and track savings goals
        </li>
      </ul>
    </div>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => preview && URL.revokeObjectURL(preview);
  }, [preview]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    setErrors({ ...errors, [name]: "" });
  }

  function handlePicture(event) {
    const file = event.target.files[0];
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) {
      setAvatar(null);
      setPreview("");
      setErrors({ ...errors, avatar: problem });
      return;
    }
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
    setErrors({ ...errors, avatar: "" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");
    const found = validateRegister(form);
    if (!avatar && !found.avatar) found.avatar = "A profile picture is required";
    if (errors.avatar && !avatar) found.avatar = errors.avatar;
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const data = new FormData();
    data.append("name", form.name.trim());
    data.append("email", form.email.trim());
    data.append("password", form.password);
    data.append("avatar", avatar);

    setSubmitting(true);
    try {
      await register(data);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout panel={<BrandPanel />}>
      <h1 className="text-center text-[32px] font-bold tracking-tight">Create Account</h1>
      <p className="mt-1 text-center text-[15px] text-muted">Join SpendWise today!</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <Alert>{serverError}</Alert>

        <div className="flex flex-col items-center gap-2">
          <label
            htmlFor="avatar"
            className="relative flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-brand-500 bg-brand-50 text-brand-600 hover:bg-brand-100"
          >
            {preview ? (
              <img src={preview} alt="Your chosen profile picture" className="h-full w-full object-cover" />
            ) : (
              <Camera size={28} aria-hidden="true" />
            )}
          </label>
          <input
            id="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePicture}
            className="sr-only"
          />
          <span className="text-sm font-medium text-ink">
            Profile picture <span className="text-red-600">*</span>
          </span>
          <span className="text-xs text-muted">JPG, PNG or WebP, up to 2 MB</span>
          {errors.avatar && <p className="text-sm text-red-600">{errors.avatar}</p>}
        </div>

        <Input id="name" name="name" icon={User} placeholder="Full Name" aria-label="Full name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} />
        <Input id="email" name="email" type="email" icon={Mail} placeholder="Email address" aria-label="Email address" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Input id="password" name="password" type="password" icon={Lock} placeholder="Password" aria-label="Password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number" value={form.password} onChange={handleChange} error={errors.password} />
        <Input id="confirmPassword" name="confirmPassword" type="password" icon={Lock} placeholder="Confirm Password" aria-label="Confirm password" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />

        <div>
          <label className="flex items-start gap-2 text-sm text-muted">
            <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} className="mt-0.5 h-4 w-4 accent-brand-500" />
            <span>
              I agree to the{" "}
              <Link to="/terms" className="font-semibold text-brand-600 hover:underline">
                Terms and Conditions
              </Link>
            </span>
          </label>
          {errors.agree && <p className="mt-1 text-sm text-red-600">{errors.agree}</p>}
        </div>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "Creating account..." : "Register"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-brand-600 hover:underline">
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}
