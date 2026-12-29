import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import { authApi } from "../../api/auth.api";
import { login } from "../../store/slices/authSlice";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

interface Errors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();

  const handleFocus = (field: keyof Errors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validate = () => {
    const newErrors: Errors = {};

    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    } else if (form.name.trim().length < 3 || form.name.trim().length > 50) {
      newErrors.name = "Use 3 to 50 characters for your name";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    } else if (form.password.length > 100) {
      newErrors.password = "Password must be at most 100 characters";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (form.confirmPassword !== form.password) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || !validate()) return;

    setLoading(true);

    try {
      const { data } = await authApi.register({
        name: form.name.trim(),
        email: form.email,
        password: form.password,
      });

      dispatch(login(data));

      toast.success("Account created successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <h1 className="mb-7 text-3xl font-semibold tracking-tight">Create Account</h1>

      <Input
        label="Name"
        type="text"
        name="name"
        autoComplete="name"
        placeholder="Your full name"
        className="min-h-12 focus:ring-2 focus:ring-indigo-200"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        onFocus={() => handleFocus("name")}
        error={errors.name}
        required
      />

      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        className="min-h-12 focus:ring-2 focus:ring-indigo-200"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        onFocus={() => handleFocus("email")}
        error={errors.email}
        required
      />

      <Input
        label="Password"
        type="password"
        name="password"
        autoComplete="new-password"
        placeholder="At least 6 characters"
        className="min-h-12 focus:ring-2 focus:ring-indigo-200"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        onFocus={() => handleFocus("password")}
        error={errors.password}
        required
      />

      <Input
        label="Confirm Password"
        type="password"
        name="confirmPassword"
        autoComplete="new-password"
        placeholder="Repeat your password"
        className="min-h-12 focus:ring-2 focus:ring-indigo-200"
        value={form.confirmPassword}
        onChange={(e) =>
          setForm({ ...form, confirmPassword: e.target.value })
        }
        onFocus={() => handleFocus("confirmPassword")}
        error={errors.confirmPassword}
        required
      />

      <Button size="md" type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account..." : "Sign Up"}
      </Button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-indigo-700 hover:underline">
          Sign In
        </Link>
      </p>
    </form>
  );
};

export default RegisterPage;
