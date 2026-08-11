import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Eye, EyeOff, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext.tsx";
import api from "../../services/api.ts";
import type { LoginResponse } from "../../types/auth.types.ts";

interface ApiResponse {
  success: boolean;
  data: LoginResponse;
  message?: string;
}

const demoAccounts = [
  { role: "Admin", email: "admin@fundsroom.com", password: "Admin@123" },
  { role: "Sales", email: "sales@fundsroom.com", password: "Sales@123" },
  { role: "Warehouse", email: "warehouse@fundsroom.com", password: "Warehouse@123" },
  { role: "Accounts", email: "accounts@fundsroom.com", password: "Accounts@123" },
];

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [demoOpen, setDemoOpen] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setFieldErrors({ email: "", password: "" });

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    const errors = {
      email: trimmedEmail ? (isValidEmail(trimmedEmail) ? "" : "Please enter a valid email address.") : "Email address is required.",
      password: trimmedPassword ? "" : "Password is required.",
    };

    if (errors.email || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<ApiResponse>("/auth/login", { email: trimmedEmail, password: trimmedPassword });
      const { user, token } = res.data.data;
      login(user, token);
      navigate("/dashboard");
    } catch (err: unknown) {
      console.error("Login error:", err);
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Invalid email or password.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const handleUseDemo = async (account: { role: string; email: string; password: string }, autoLogin = true) => {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
    setFieldErrors({ email: "", password: "" });

    if (!autoLogin) return;

    setLoading(true);
    try {
      const res = await api.post<ApiResponse>("/auth/login", { email: account.email, password: account.password });
      const { user, token } = res.data.data;
      login(user, token);
      navigate("/dashboard");
    } catch (err: unknown) {
      console.error("Demo login error:", err);
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Invalid email or password.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-['Outfit',sans-serif]">
      <div className="flex min-h-screen flex-col lg:flex-row">
        {/* Left Ambient Hero Section */}
        <section className="relative hidden w-full flex-1 overflow-hidden bg-neutral-950 text-white lg:flex flex-col justify-between p-12 xl:p-16">
          {/* Ambient Glowing Orbs */}
          <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
              <div className="h-9 w-9 rounded-xl bg-white text-neutral-950 flex items-center justify-center font-extrabold text-lg shadow-lg">
                F
              </div>
              <span className="text-lg font-extrabold tracking-tight text-white">Fundsroom ERP</span>
            </div>

            <span className="inline-flex items-center rounded-full bg-neutral-900/90 px-3.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20 mb-6">
              <ShieldCheck className="mr-2 h-3.5 w-3.5" />
              Enterprise Operations & CRM Suite
            </span>

            <h1 className="max-w-xl text-4xl font-extrabold tracking-tight text-white xl:text-5xl leading-tight">
              Streamlined Wholesale & Distribution Management
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-neutral-400 font-medium">
              Real-time customer relationship management, warehouse tracking, delivery challans, and financial operations in a single unified dashboard.
            </p>
          </div>

          {/* Floating Metric Highlights */}
          <div className="relative z-10 mt-12 grid grid-cols-2 gap-4 max-w-lg">
            <div className="glass-dark rounded-2xl p-4 border border-white/10">
              <p className="text-2xl font-extrabold text-white">100%</p>
              <p className="text-xs text-neutral-400 font-medium mt-0.5">Real-time Stock Sync</p>
            </div>
            <div className="glass-dark rounded-2xl p-4 border border-white/10">
              <p className="text-2xl font-extrabold text-emerald-400">⚡ Fast</p>
              <p className="text-xs text-neutral-400 font-medium mt-0.5">Delivery Challan Generation</p>
            </div>
          </div>

          <div className="relative z-10 mt-8 text-xs text-neutral-500 font-medium">
            <p>© 2026 Fundsroom ERP Systems Inc. All rights reserved.</p>
          </div>
        </section>

        {/* Right Form Container */}
        <main className="flex w-full flex-col justify-center px-6 py-10 sm:px-10 lg:w-[48%] xl:w-[42%] lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <div className="rounded-3xl border border-neutral-200/80 bg-white/90 backdrop-blur-md p-8 shadow-xl shadow-neutral-950/5 sm:p-10">
              <div className="mb-8 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-950 text-white">
                    <span className="text-base font-bold">F</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-800">Fundsroom ERP</p>
                    <p className="text-[10px] text-neutral-400 font-medium">Enterprise operations platform</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Welcome back</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-neutral-950">
                  Sign in to your account
                </h2>
                <p className="mt-1.5 text-xs text-neutral-500 font-medium">
                  Select a demo account below or enter your credentials.
                </p>
              </div>

              {/* Quick Demo Access Pills */}
              <div className="mb-6">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">1-Click Demo Login</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {demoAccounts.map((account) => (
                    <button
                      key={account.role}
                      type="button"
                      disabled={loading}
                      onClick={() => handleUseDemo(account, true)}
                      className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-neutral-200/80 bg-neutral-50 hover:bg-neutral-950 hover:text-white hover:border-neutral-950 transition-all duration-200 text-neutral-800 disabled:opacity-50"
                    >
                      <span className="text-xs font-bold">{account.role}</span>
                      <span className="text-[9px] opacity-60 font-medium">Click to Login</span>
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                      Email address
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                        <Mail className="h-4 w-4" />
                      </span>
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className={`w-full rounded-xl border px-4 py-2.5 pl-11 text-sm text-neutral-900 transition focus:outline-none focus:ring-2 focus:ring-neutral-950/10 focus:border-neutral-950 ${
                          fieldErrors.email ? "border-red-300 bg-red-50 focus:border-red-400" : "border-neutral-200 bg-white"
                        }`}
                        disabled={loading}
                        autoComplete="email"
                      />
                    </div>
                    {fieldErrors.email ? (
                      <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.email}</p>
                    ) : (
                      <p className="mt-1 text-[11px] text-neutral-400 font-medium">Use your corporate ERP email address.</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className={`w-full rounded-xl border px-4 py-2.5 pr-12 text-sm text-neutral-900 transition focus:outline-none focus:ring-2 focus:ring-neutral-950/10 focus:border-neutral-950 ${
                          fieldErrors.password ? "border-red-300 bg-red-50 focus:border-red-400" : "border-neutral-200 bg-white"
                        }`}
                        disabled={loading}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 transition hover:text-neutral-800"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {fieldErrors.password ? (
                      <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.password}</p>
                    ) : (
                      <p className="mt-1 text-[11px] text-neutral-400 font-medium">Keep your password private.</p>
                    )}
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50/50 px-4 py-2.5 text-xs font-semibold text-red-600">
                      {error}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between py-1">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-600 select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-neutral-300 text-neutral-950 focus:ring-neutral-950/20 accent-neutral-950"
                        disabled={loading}
                      />
                      Remember me
                    </label>
                    <button
                      type="button"
                      className="text-xs font-semibold text-neutral-600 transition hover:text-neutral-900"
                      onClick={(e) => e.preventDefault()}
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center rounded-xl bg-neutral-950 px-4 py-2.5 text-sm font-semibold text-white transition duration-200 hover:bg-neutral-800 active:scale-[0.98] disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-75"
                  >
                    {loading ? (
                      <>
                        <span className="mr-2 inline-flex h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-6 rounded-xl border border-neutral-200/60 bg-neutral-50 p-4">
                <button
                  type="button"
                  className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-neutral-800 hover:text-neutral-950"
                  onClick={() => setDemoOpen((value) => !value)}
                >
                  <span>Demo Credentials & Accounts</span>
                  {demoOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {demoOpen && (
                  <div className="mt-3 space-y-2 text-xs text-neutral-700">
                    {demoAccounts.map((account) => (
                      <div
                        key={account.role}
                        className="flex flex-col gap-2 rounded-xl border border-neutral-200/50 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-xs font-bold text-neutral-900">{account.role} Account</p>
                          <p className="mt-0.5 text-xs text-neutral-400 font-medium">{account.email}</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUseDemo(account, false)}
                            className="inline-flex items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900"
                          >
                            Fill Form
                          </button>
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleUseDemo(account, true)}
                            className="inline-flex items-center justify-center rounded-lg bg-neutral-950 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-neutral-800 disabled:opacity-50"
                          >
                            Sign In
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-8 text-center text-xs leading-5 text-slate-500">
                <p>© 2026 Fundsroom ERP</p>
                <p>Secure business operations platform</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
