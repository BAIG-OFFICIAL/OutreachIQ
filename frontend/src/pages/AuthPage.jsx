import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiCommand, FiInfo } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/common/Notice';

export default function AuthPage() {
  const { user, ready, connectionError, login } = useAuth();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (ready && user) return <Navigate replace to="/" />;

  const continueToPreview = async () => {
    setNotice(null);
    setSubmitting(true);
    try {
      await login();
      navigate('/', { replace: true });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <Link className="auth-brand" to="/login">
          <span className="brand-mark"><FiCommand /></span>
          <span className="brand-name">Outreach<span>IQ</span></span>
        </Link>
        <div className="auth-visual-copy">
          <span className="eyebrow">YOUR OUTREACH WORKSPACE</span>
          <h1>Better conversations<br />start with better context.</h1>
          <p>Bring your leads, campaigns, and outreach workflows together in one workspace.</p>
        </div>
        <div className="auth-visual-art" aria-hidden="true">
          <div className="auth-art-orbit" />
          <div className="auth-art-card"><FiCommand /><span>Thoughtful outreach</span><b>● ● ●</b></div>
          <span className="auth-art-point point-a" />
          <span className="auth-art-point point-b" />
        </div>
        <span className="auth-visual-footer">A smarter way to build customer relationships.</span>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <span className="brand-mark"><FiCommand /></span>
            <span className="brand-name">Outreach<span>IQ</span></span>
          </div>
          <span className="eyebrow">LOCAL PREVIEW</span>
          <h2>Open the local workspace</h2>
          <p className="auth-description">
            Continue to the frontend preview. No account, password, or online service is required.
          </p>

          <Notice notice={connectionError ? { type: 'error', text: connectionError } : notice} />

          <button
            className="button button-primary button-full auth-submit"
            disabled={submitting || !ready}
            onClick={continueToPreview}
            type="button"
          >
            {submitting ? 'Please wait…' : 'Continue to preview'}
            {!submitting && <FiArrowRight aria-hidden="true" />}
          </button>

          <div className="auth-security">
            <FiInfo aria-hidden="true" />
            Preview data stays in memory and resets when you refresh.
          </div>
        </div>
      </section>
    </main>
  );
}
