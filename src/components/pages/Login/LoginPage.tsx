import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { loginSchema } from "@/schemas/auth";
import { useAuthStore } from "@/stores/authStore";
import { ROUTES } from "@/constants/routes";
import { Eye, EyeOff, Lock, ScanFace, User } from "lucide-react";
import { captureFrame } from "@/utils/captureFrame";

import Modal from "@/components/molecules/Modal";
import FaceIdLoader from "@/components/atoms/common/FaceIdLoader";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import type { LoginRequest } from "@/types/auth";

const LoginPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const login = useAuthStore((s) => s.login);
  const clearError = useAuthStore((s) => s.clearError);
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [faceScanning, setFaceScanning] = useState(false);
  const faceCancelledRef = useRef(false);
  const [faceAttempts, setFaceAttempts] = useState(() => {
    const saved = localStorage.getItem("face_login_attempts");
    if (saved) {
      try {
        const { count, ts } = JSON.parse(saved);
        if (Date.now() - ts < 5 * 60 * 1000) return count;
      } catch {}
    }
    return 0;
  });
  const faceBlockedUntil = (() => {
    const saved = localStorage.getItem("face_login_attempts");
    if (saved) {
      try {
        const { count, ts } = JSON.parse(saved);
        if (count >= 5 && Date.now() - ts < 5 * 60 * 1000) return ts + 5 * 60 * 1000;
      } catch {}
    }
    return null;
  })();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const faceLogin = useAuthStore((s) => s.faceLogin);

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

  useEffect(() => {
    if (error) {
      notifyError(error);
      setLocalError(error);
    }
  }, [error]);

  const onSubmit = async (data: LoginRequest) => {
    setLocalError(null);
    clearError();
    try {
      await login(data);
      // login now throws on failure, so reaching here means success
      if (useAuthStore.getState().isAuthenticated) {
        notifySuccess("Login successful");
      } else {
        // Check if store still has error (fallback)
        const currentError = useAuthStore.getState().error;
        if (currentError) {
          setLocalError(currentError);
          notifyError(currentError);
        }
      }
    } catch (e) {
      const msg = getErrorMessage(e);
      setLocalError(msg);
      notifyError(msg);
    }
  };

  const blocked = faceAttempts >= 5 && faceBlockedUntil && Date.now() < faceBlockedUntil;

  const stopFaceStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const waitForVideo = (v: HTMLVideoElement, timeoutMs = 6000) =>
    new Promise<void>((resolve, reject) => {
      const start = Date.now();
      const tick = () => {
        if (v.readyState >= 2 && v.videoWidth > 0) resolve();
        else if (Date.now() - start > timeoutMs) reject(new Error("Camera timed out"));
        else setTimeout(tick, 100);
      };
      tick();
    });

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const cancelFaceScan = () => {
    faceCancelledRef.current = true;
    stopFaceStream();
    setFaceScanning(false);
  };

  const startFaceLogin = async () => {
    if (blocked || faceScanning) {
      if (blocked) notifyError("Too many face attempts. Please use password for 5 minutes.");
      return;
    }
    faceCancelledRef.current = false;
    setFaceScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } });
      if (faceCancelledRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      const v = videoRef.current;
      if (!v) throw new Error("Camera unavailable");
      v.srcObject = stream;
      await v.play();
      await waitForVideo(v);
      await sleep(900);
      if (faceCancelledRef.current) return;
      const base64 = captureFrame(v);
      stopFaceStream();
      if (!base64) throw new Error("Could not capture frame. Try again.");
      const b64 = base64.replace(/^data:image\/jpeg;base64,/, "");
      await faceLogin(b64);
      notifySuccess("Face login successful");
      localStorage.removeItem("face_login_attempts");
      setFaceAttempts(0);
    } catch (e: any) {
      if (faceCancelledRef.current) return;
      if (e?.name === "NotAllowedError") {
        notifyError("Camera access denied");
      } else if (e?.message === "Camera timed out" || e?.message === "Camera unavailable") {
        notifyError("Camera timed out. Try again.");
      } else {
        const msg = getErrorMessage(e);
        notifyError(msg);
        const next = faceAttempts + 1;
        setFaceAttempts(next);
        localStorage.setItem("face_login_attempts", JSON.stringify({ count: next, ts: Date.now() }));
        if (next >= 5) {
          notifyError("Too many attempts. Use password for 5 minutes.");
        }
      }
    } finally {
      stopFaceStream();
      if (!faceCancelledRef.current) setFaceScanning(false);
    }
  };

  return (
    <main className="min-h-screen bg-bg-app text-text-main">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-slate-950 px-10 py-10 text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:44px_44px]" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-teal-500/18 to-transparent" />

          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-surface/10">
              <ScanFace size={21} />
            </div>
            <div>
              <p className="text-sm font-semibold">AttendAI</p>
              <p className="text-xs text-slate-400">For admins, teachers & students</p>
            </div>
          </div>

          <div className="relative my-auto max-w-xl">
            <h1 className="max-w-lg text-5xl font-semibold leading-[1.05] tracking-normal">
              Attendance made simple for everyone.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-slate-300">
              One login for the whole college. Teachers mark attendance in seconds, students check their own records, and admins manage classes, notices, and leave requests.
            </p>

            <div className="mt-12 grid max-w-lg grid-cols-3 gap-3">
              {[
                ["Seconds", "to mark attendance"],
                ["Live", "attendance records"],
                ["Everyone", "admins, teachers, students"],
              ].map(([value, label]) => (
                <div key={label} className="border-l border-white/15 pl-4">
                  <p className="text-2xl font-semibold text-white">{value}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative h-36 overflow-hidden rounded-lg border border-white/10 bg-surface/[0.04]">
            <div className="grid h-full grid-cols-6 gap-px bg-surface/10">
              {Array.from({ length: 18 }).map((_, index) => (
                <div
                  key={index}
                  className={`bg-slate-950/90 ${index % 5 === 0 ? "bg-teal-400/20" : ""} ${index % 7 === 0 ? "bg-amber-300/15" : ""}`}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[410px]">
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-primary text-white">
                <ScanFace size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold">AttendAI</p>
                <p className="text-xs text-text-muted">For admins, teachers & students</p>
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-primary">Welcome back</p>
              <h2 className="text-3xl font-semibold tracking-normal text-text-main">Sign in</h2>
              <p className="mt-2 text-sm text-text-muted">Use your staff or student credentials to continue.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-text-main">
                  Username
                </label>
                <div className="relative">
                  <User size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    id="username"
                    {...register("username")}
                    className="h-12 w-full rounded-lg border border-border-main bg-surface px-4 pl-11 text-sm text-text-main shadow-sm outline-none transition focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/20"
                    placeholder="e.g. admin"
                    autoComplete="username"
                  />
                </div>
                {errors.username && <p className="mt-1.5 text-xs text-red-600">{errors.username.message}</p>}
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-text-main">
                  Password
                </label>
                <div className="relative">
                  <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    id="password"
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    className="h-12 w-full rounded-lg border border-border-main bg-surface px-4 pl-11 pr-11 text-sm text-text-main shadow-sm outline-none transition focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/20"
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-text-muted transition hover:bg-bg-app hover:text-text-main"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
              </div>

              {(error || localError) ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  {error || localError}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-primary/90 focus:outline-none focus:ring-4 focus:ring-brand-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border-main" /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-bg-app px-2 text-text-muted">Or</span></div>
              </div>
              <button
                type="button"
                onClick={startFaceLogin}
                disabled={!!blocked}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-border-main bg-surface px-4 text-sm font-semibold text-text-main shadow-sm transition hover:bg-bg-app disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ScanFace size={17} />
                {blocked ? "Face ID blocked — use password" : "Sign in with Face ID"}
              </button>
              {blocked && faceBlockedUntil && (
                <p className="text-xs text-amber-600 text-center">Too many attempts. Try again after {Math.ceil((faceBlockedUntil - Date.now()) / 1000 / 60)} min.</p>
              )}
            </form>

            <p className="mt-12 text-xs text-text-muted">
              © {new Date().getFullYear()} AttendAI
            </p>
          </div>
        </section>
      </div>
      <video ref={videoRef} autoPlay playsInline muted aria-hidden className="pointer-events-none absolute h-px w-px opacity-0" />
      <Modal open={faceScanning} onClose={cancelFaceScan} title="Face ID" width={380}>
        <div className="flex flex-col items-center gap-5 py-4">
          <FaceIdLoader size={124} />
          <div className="text-center">
            <p className="text-sm font-semibold text-text-main">Authenticating with Face ID…</p>
            <p className="mt-1 text-xs text-text-muted">Look at the camera</p>
          </div>
          <button
            type="button"
            onClick={cancelFaceScan}
            className="h-10 rounded-xl border border-border-main bg-surface px-6 text-sm font-medium text-text-main"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </main>
  );
};

export default LoginPage;
