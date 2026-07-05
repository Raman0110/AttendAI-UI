import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { loginSchema } from "@/schemas/auth";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { loginThunk, clearAuthError } from "@/redux/slices/authSlice";
import { ROUTES } from "@/constants/routes";
import { Eye, EyeOff, Loader2, ScanFace, ArrowRight, Lock } from "lucide-react";
import type { LoginRequest } from "@/types/auth";

const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useAppSelector((s) => s.auth);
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
    dispatch(clearAuthError());
  }, [dispatch]);

  const onSubmit = (data: LoginRequest) => {
    dispatch(loginThunk(data));
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left - Brand side */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 items-center justify-center">
        <div className="absolute inset-0">
          <div className="absolute top-20 -left-20 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative text-center px-12 max-w-md">
          <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-2xl">
            <ScanFace size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">AttendAI</h1>
          <p className="text-lg text-indigo-200/80 leading-relaxed">
            Face recognition attendance system. Secure, fast, and intelligent.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-3">
            {[
              { label: "Secure", desc: "2FA ready" },
              { label: "Fast", desc: "< 1 sec" },
              { label: "Smart", desc: "AI powered" },
            ].map((item) => (
              <div key={item.label} className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/5">
                <p className="text-white font-semibold text-sm">{item.label}</p>
                <p className="text-indigo-300/60 text-xs mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right - Form side */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-white min-h-screen lg:min-h-0">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="text-center mb-10 lg:hidden">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg">
              <ScanFace size={26} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">AttendAI</h1>
            <p className="text-sm text-gray-400 mt-1">Sign in to your account</p>
          </div>

          <div className="hidden lg:block mb-10">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Welcome back</h2>
            <p className="text-sm text-gray-400 mt-1.5">Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
              <div className="relative">
                <input
                  {...register("username")}
                  className="w-full px-4 py-3 pl-10 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-gray-50/50"
                  placeholder="Enter your username"
                />
                <ScanFace size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
              </div>
              {errors.username && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.username.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  className="w-full px-4 py-3 pl-10 pr-10 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-gray-50/50"
                  placeholder="Enter your password"
                />
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.password.message}</p>}
            </div>

            {error && (
              <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl">
                <p className="text-sm text-red-600 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                  {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <ArrowRight size={18} />
              )}
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-8">
            Don&apos;t have an account?{" "}
            <Link to={ROUTES.REGISTER} className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
