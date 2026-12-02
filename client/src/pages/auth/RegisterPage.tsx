import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import SEO from '../../components/SEO';
import AuthSplitLayout, { GoogleButton, OrDivider, authInputCls } from '../../components/auth/AuthSplitLayout';
import { API_BASE_URL } from '../../features/api/api';
import { loginAPI, registerAPI } from '../../features/auth/authService';
import { errMsg } from '../../features/nepal/api';
import { useAuth } from '../../contexts/AuthContext';
import notify from '../../utils/notify';

/**
 * Email + password sign-up was commented out in the old page, so only Google sign-up was live.
 * Keep it that way by leaving this false. Set it to true to show the email form again.
 */
const ENABLE_EMAIL_SIGNUP = false;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth() as { setUser: (u: unknown) => void };
  const role = 'developer'; // the Builder / Investor picker is still switched off
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await registerAPI(name.trim(), email.trim(), password, role);
      const { user } = await loginAPI(email.trim(), password);
      setUser(user);
      navigate('/onboarding', { replace: true });
    } catch (err) {
      notify.error(errMsg(err, 'Could not create your account'));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = () => {
    window.location.href = `${API_BASE_URL}/api/auth/google`;
  };

  return (
    <AuthSplitLayout
      image="/images/optimized/community.webp"
      eyebrow="Join the community"
      headline={<>Build something meaningful, <span className="text-white/60">together.</span></>}
      subline="Create a free account to share what you are building, get feedback early and find the teammates you are missing."
    >
      <SEO
        title="Join Open Source Nepal"
        description="Create your free account to share ideas, find teammates and build projects with Nepal's developer community."
        url="/register"
      />

      <div className="mb-8">
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[32px]">Create your account</h1>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
          Already a member?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
        </p>
      </div>

      <GoogleButton label="Sign up with Google" onClick={handleGoogle} />

      {ENABLE_EMAIL_SIGNUP && (
        <>
          <OrDivider>Or use your email</OrDivider>
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-[13px] font-semibold text-foreground">Full name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input id="name" required autoComplete="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className={`${authInputCls} pl-10 pr-4`} />
              </div>
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-[13px] font-semibold text-foreground">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={`${authInputCls} pl-10 pr-4`} />
              </div>
            </div>
            <div>
              <label htmlFor="pw" className="mb-2 block text-[13px] font-semibold text-foreground">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  id="pw"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${authInputCls} pl-10 pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </>
      )}
    </AuthSplitLayout>
  );
}