import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { loginSchema } from "@/schemas/auth";
import { useAuthStore } from "@/stores/authStore";
import { ROUTES } from "@/constants/routes";
import { Eye, EyeOff, Lock, LogIn, ScanFace, ShieldCheck, User } from "lucide-react";
import type { LoginRequest } from "@/types/auth";

const LoginPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const login = useAuthStore((s) => s.login);
  const clearError = useAuthStore((s) => s.clearError);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isAuthenticated) navigate(ROUTES.DASHBOARD, { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const onSubmit = (data: LoginRequest) => {
    login(data);
  };

  return (
    <main className="min-h-screen bg-[#f6f7f4] text-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-slate-950 px-10 py-10 text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:44px_44px]" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-teal-500/18 to-transparent" />

          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/10">
              <ScanFace size={21} />
            </div>
            <div>
              <p className="text-sm font-semibold">AttendAI</p>
              <p className="text-xs text-slate-400">Attendance operations</p>
            </div>
          </div>

          <div className="relative my-auto max-w-xl">
            <h1 className="max-w-lg text-5xl font-semibold leading-[1.05] tracking-normal">
              Start the day with a cleaner attendance desk.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-slate-300">
              Sign in to manage classes, face enrollment, notices, and daily attendance without digging through admin clutter.
            </p>

            <div className="mt-12 grid max-w-lg grid-cols-3 gap-3">
              {[
                ["Live", "class status"],
                ["SMTP", "notice delivery"],
              ].map(([value, label]) => (
                <div key={label} className="border-l border-white/15 pl-4">
                  <p className="text-2xl font-semibold text-white">{value}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative h-36 overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
            <div className="grid h-full grid-cols-6 gap-px bg-white/10">
              {Array.from({ length: 18 }).map((_, index) => (
                <div
                  key={index}
                  className={`bg-slate-950/90 ${index % 5 === 0 ? "bg-teal-400/20" : ""} ${index % 7 === 0 ? "bg-amber-300/15" : ""}`}
                />
              ))}
            </div>
            <div className="absolute left-6 top-6">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Today</p>
              <p className="mt-2 text-3xl font-semibold">342 checked in</p>
            </div>
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[410px]">
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-white">
                <ScanFace size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold">AttendAI</p>
                <p className="text-xs text-slate-500">Attendance operations</p>
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">Welcome back</p>
              <h2 className="text-3xl font-semibold tracking-normal text-slate-950">Sign in</h2>
              <p className="mt-2 text-sm text-slate-500">Use your staff or student credentials to continue.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-slate-700">
                  Username
                </label>
                <div className="relative">
                  <User size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="username"
                    {...register("username")}
                    className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 pl-11 text-sm text-slate-950 shadow-sm outline-none transition focus:border-slate-950 focus:ring-4 focus:ring-slate-200"
                    placeholder="e.g. admin"
                    autoComplete="username"
                  />
                </div>
                {errors.username && <p className="mt-1.5 text-xs text-red-600">{errors.username.message}</p>}
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 pl-11 pr-11 text-sm text-slate-950 shadow-sm outline-none transition focus:border-slate-950 focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
              </div>

              {error ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white/80 border-t-transparent animate-spin" />
                    Signing in
                  </>
                ) : (
                  <>
                    <LogIn size={17} />
                    Sign in
                  </>
                )}
              </button>
            </form>

            <p className="mt-12 text-xs text-slate-400">
              © {new Date().getFullYear()} AttendAI
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
