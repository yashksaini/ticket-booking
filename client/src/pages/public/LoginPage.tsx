import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import { authApi } from "../../api/auth.api";
import { login } from "../../store/slices/authSlice";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

interface Errors {
  email?: string;
  password?: string;
}

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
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

    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || !validate()) return;

    setLoading(true);

    try {
      const { data } = await authApi.login(form);

      dispatch(login(data));

      toast.success("Login successful");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <h1 className="mb-7 text-3xl font-semibold tracking-tight">Sign In</h1>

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
        autoComplete="current-password"
        placeholder="Enter your password"
        className="min-h-12 focus:ring-2 focus:ring-indigo-200"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        onFocus={() => handleFocus("password")}
        error={errors.password}
        required
      />

      <Button size="md" type="submit" className="w-full" disabled={loading}>
        {loading ? "Signing in..." : "Sign In"}
      </Button>

      <p className="text-center text-sm text-slate-600">
        New to Ticket Booking?{" "}
        <Link to="/register" className="font-semibold text-indigo-700 hover:underline">
          Create Account
        </Link>
      </p>
    </form>
  );
};

export default LoginPage;
