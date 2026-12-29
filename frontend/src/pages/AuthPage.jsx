import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiCommand, FiEye, FiEyeOff, FiLock, FiMail } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import '../styles/AuthPage.css';

export default function AuthPage() {
  const { user, ready, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (ready && user) return <Navigate replace to="/dashboard" />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-story">
        <Link className="auth-brand" to="/">
          <span className="brand-mark"><FiCommand /></span>
          <span className="brand-name">Outreach<span>IQ</span></span>
        </Link>
        <div className="auth-story-copy">
          <span className="eyebrow">WELCOME BACK</span>
          <h1>Turn every lead into a better conversation.</h1>
          <p>Manage leads, campaigns, drafts, follow-ups, replies and analytics from one calm workspace.</p>
        </div>
        <div className="auth-story-orbit" aria-hidden="true">
          <span /><span /><span />
        </div>
        <span className="auth-story-footer">A smarter way to build customer relationships.</span>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-inner">
          <Link className="auth-mobile-brand" to="/">
            <span className="brand-mark"><FiCommand /></span>
            <span className="brand-name">Outreach<span>IQ</span></span>
          </Link>
          <span className="eyebrow">SIGN IN</span>
          <h2>Open your workspace</h2>
          <p className="auth-description">Use the demo credentials shown below to enter the frontend preview.</p>
          <div className="demo-credentials">
            <span><FiMail /> abc@abc.com</span>
            <span><FiLock /> abc@12345</span>
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <div className="auth-input">
              <FiMail aria-hidden="true" />
              <input
                autoComplete="email"
                id="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </div>
            <label htmlFor="password">Password</label>
            <div className="auth-input">
              <FiLock aria-hidden="true" />
              <input
                autoComplete="current-password"
                id="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="button button-primary button-full auth-submit" disabled={submitting || !ready} type="submit">
              {submitting ? 'Signing in…' : 'Sign in'}
              {!submitting && <FiArrowRight aria-hidden="true" />}
            </button>
          </form>
          <p className="auth-switch">New to OutreachIQ? <Link to="/signup">Create an account</Link></p>
        </div>
      </section>
    </main>
  );
}
