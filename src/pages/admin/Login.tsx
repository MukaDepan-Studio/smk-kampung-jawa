import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { startAdminSession } from './session';

const DEMO_EMAIL = 'admin@smkkj.demo';
const DEMO_PASSWORD = 'demo1234';

/**
 * W10. One screen, no sign-up, no marketing copy.
 * The credentials below are a demo seed, not a real account.
 */
export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok =
      email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;

    if (!ok) {
      setError('E-mel atau kata laluan tidak sah. Guna akaun demo di bawah.');
      return;
    }

    startAdminSession();
    navigate('/admin', { replace: true });
  };

  return (
    <main className="grid min-h-svh place-items-center bg-canvas px-6 py-16">
      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-3 rounded-full py-1 pr-2"
        >
          <img src="/brand/logo-mark-256.png" alt="" className="size-10 rounded-full" />
          <span className="font-condensed text-sm font-semibold uppercase tracking-[0.18em]">
            SMKKJ
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <h1 className="display-serif text-3xl">Masuk pentadbir</h1>
          <span className="rounded-full border border-line-strong bg-canvas-warm px-2 py-0.5 font-condensed text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            Demo
          </span>
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          Pengesahan demo sahaja — tiada akaun sebenar disambungkan.
        </p>

        <form className="mt-8 grid gap-4" onSubmit={submit} noValidate>
          <label className="grid gap-2 text-sm">
            <span className="eyebrow text-ink-soft">E-mel</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
              }}
              aria-invalid={error !== null}
              aria-describedby="login-help"
              className="h-11 rounded-input border border-line bg-surface px-3 text-ink outline-none transition-colors focus:border-ink aria-[invalid=true]:border-red"
            />
          </label>

          <label className="grid gap-2 text-sm">
            <span className="eyebrow text-ink-soft">Kata laluan</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError(null);
              }}
              aria-invalid={error !== null}
              aria-describedby="login-help"
              className="h-11 rounded-input border border-line bg-surface px-3 text-ink outline-none transition-colors focus:border-ink aria-[invalid=true]:border-red"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-input border border-red/40 bg-red/5 px-3 py-2 text-sm text-red"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-1 h-11 rounded-full bg-brand text-sm font-medium text-primary-foreground transition-transform duration-200 ease-brand hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            Masuk
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <button
            type="button"
            onClick={fillDemo}
            className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-ink hover:text-ink"
          >
            Guna akaun demo
          </button>
          <span id="login-help">Tiada pendaftaran sendiri.</span>
        </div>

        <Link to="/" className="mt-10 inline-block text-sm text-ink-soft underline-offset-4 hover:underline">
          Kembali ke laman
        </Link>
      </div>
    </main>
  );
}
