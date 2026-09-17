import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { registerSchema } from "@/schemas/auth";
import { registerApi } from "@/api/auth";
import { ROUTES } from "@/constants/routes";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { Loader2, ScanFace, ArrowLeft, Eye, EyeOff, Mail, User, Lock } from "lucide-react";

interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirm_password: string;
  full_name?: string;
}

const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      await registerApi({
        username: data.username,
        email: data.email,
        password: data.password,
        full_name: data.full_name,
      });
      notifySuccess("Account created! Please sign in.");
      navigate(ROUTES.LOGIN);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 items-center justify-center">
        <div className="absolute inset-0">
          <div className="absolute top-20 -right-20 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl" />
        </div>
        <div className="relative text-center px-12 max-w-md">
          <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-surface/10 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-2xl">
            <ScanFace size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">Join AttendAI</h1>
          <p className="text-lg text-indigo-200/80 leading-relaxed">
            Create your account and start using face recognition attendance.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-surface min-h-screen lg:min-h-0">
        <div className="w-full max-w-sm">
          <button
            onClick={() => navigate(ROUTES.LOGIN)}
            className="flex items-center gap-2 text-sm text-text-muted hover:text-text-muted mb-8 transition-colors group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            Back to sign in
          </button>

          <div className="text-center lg:hidden mb-8">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg">
              <ScanFace size={26} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-text-main">Create account</h1>
          </div>

          <div className="hidden lg:block mb-8">
            <h2 className="text-2xl font-bold text-text-main tracking-tight">Create account</h2>
            <p className="text-sm text-text-muted mt-1.5">Join AttendAI today</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  {...register("full_name")}
                  className="w-full px-4 py-3 pl-10 border border-border-main rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-bg-app/50"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Username</label>
              <input
                {...register("username")}
                className="w-full px-4 py-3 border border-border-main rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-bg-app/50"
                placeholder="johndoe"
              />
              {errors.username && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.username.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  {...register("email")}
                  type="email"
                  className="w-full px-4 py-3 pl-10 border border-border-main rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-bg-app/50"
                  placeholder="john@example.com"
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  className="w-full px-4 py-3 pl-10 pr-10 border border-border-main rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-bg-app/50"
                  placeholder="Min. 6 characters"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-muted">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  {...register("confirm_password")}
                  type="password"
                  className="w-full px-4 py-3 pl-10 border border-border-main rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-bg-app/50"
                  placeholder="Repeat your password"
                />
              </div>
              {errors.confirm_password && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.confirm_password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            Already have an account?{" "}
            <Link to={ROUTES.LOGIN} className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
