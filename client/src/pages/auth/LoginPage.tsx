import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import Alert from "../../components/Alert";
import SEO from "../../components/SEO";
import AuthSplitLayout, { GoogleButton, OrDivider, authInputCls } from "../../components/auth/AuthSplitLayout";
import { loginAPI } from "../../features/auth/authService";
import { useAuth } from "../../contexts/AuthContext";
import { api, API_BASE_URL } from "../../features/api/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuth();

  useEffect(() => {
    if (!user) return;

    const state = location.state as { from?: string } | null;
    navigate(state?.from || "/home", { replace: true });
  }, [location.state, navigate, user]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const isGoogleSuccess = params.get("google") === "success";
    if (!isGoogleSuccess || user) return;

    const syncGoogleLogin = async () => {
      try {
        const res = await api.get("/api/auth/me");
        const userData = res?.data;
        if (!userData) return;

        setUser(userData);

        // sticky note logic
        const saved = sessionStorage.getItem("postLoginPath");
        const safePath = saved && saved.startsWith("/") && !saved.startsWith("//") ? saved : null;
        const redirectTarget = params.get("redirect") === "dashboard" ? "/dashboard" : (safePath || "/home");

        navigate(redirectTarget, { replace: true });
      } catch (err: any) {
        const message = err?.response?.data?.message || "Google login completed but session sync failed. Please retry.";
        setError(message);
      }
    };

    syncGoogleLogin();
  }, [location.search, navigate, setUser, user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginAPI(email, password);
      setUser(data.user);
      setSuccess("Login successful! Redirecting...");
    } catch (err: any) {
      const message = err?.response?.data?.message || "Invalid credentials. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };
  const handleGoogleLogin = () => {
    // Remember where the user was heading; Google sends them back to /login
    const from = (location.state as { from?: string } | null)?.from;
    if (from) sessionStorage.setItem("postLoginPath", from);
    window.location.href = `${API_BASE_URL}/api/auth/google`;
  };

  return (
    <AuthSplitLayout
      image="/images/optimized/hero-bg.webp"
      eyebrow="Welcome back"
      headline={<>Your next build is <span className="text-white/60">waiting for you.</span></>}
      subline="Pick up where you left off: your projects, your feedback and the people you are building with."
    >
      <SEO
        title="Login – Open Source Nepal"
        description="Log in to Open Source Nepal – the launch platform for modern builders. Discover startups, join the community, and launch your next big idea."
        keywords="Open Source Nepal login, startup launch, founder community, launch platform"
        url="/login"
      />

      <div className="mb-8">
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[32px]">Sign in</h1>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
          New here?{" "}
          <Link to="/register" className="font-semibold text-primary hover:underline">Create an account</Link>
        </p>
      </div>

      <Alert message={error} type="error" />
      <Alert message={success} type="success" />

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-[13px] font-semibold text-foreground">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${authInputCls} pl-10 pr-4`}
              required
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="password" className="block text-[13px] font-semibold text-foreground">Password</label>
            <Link to="/forgot-password" className="text-[13px] font-medium text-primary hover:underline">Forgot password?</Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${authInputCls} pl-10 pr-11`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      <OrDivider>Or continue with</OrDivider>
      <GoogleButton onClick={handleGoogleLogin} />
    </AuthSplitLayout>
  );
}