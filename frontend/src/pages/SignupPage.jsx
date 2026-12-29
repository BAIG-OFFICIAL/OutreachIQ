import { Link } from 'react-router-dom';
import { FiArrowRight, FiCommand, FiLock, FiMail, FiPhone, FiUser } from 'react-icons/fi';
import '../styles/AuthPage.css';

export default function SignupPage() {
  return (
    <main className="signup-shell">
      <section className="signup-story">
        <Link className="auth-brand" to="/">
          <span className="brand-mark"><FiCommand /></span>
          <span className="brand-name">Outreach<span>IQ</span></span>
        </Link>
        <div className="signup-story-copy">
          <span className="eyebrow">CREATE ACCOUNT</span>
          <h1>A focused workspace for better outreach.</h1>
          <p>Account creation is being prepared for a later release. This page is a frontend preview only.</p>
        </div>
        <div className="signup-story-grid" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6].map((item) => <span key={item} />)}
        </div>
      </section>
      <section className="signup-panel">
        <div className="signup-panel-inner">
          <Link className="auth-mobile-brand" to="/">
            <span className="brand-mark"><FiCommand /></span>
            <span className="brand-name">Outreach<span>IQ</span></span>
          </Link>
          <span className="eyebrow">NEW WORKSPACE</span>
          <h2>Create your account</h2>
          <p className="auth-description">Enter your details below. This preview does not save or submit account data.</p>
          <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="signup-name">Full name</label>
            <div className="auth-input"><FiUser /><input id="signup-name" placeholder="Your full name" type="text" /></div>
            <label htmlFor="signup-phone">Phone number</label>
            <div className="auth-input"><FiPhone /><input id="signup-phone" placeholder="+92 300 0000000" type="tel" /></div>
            <label htmlFor="signup-email">Email address</label>
            <div className="auth-input"><FiMail /><input id="signup-email" placeholder="you@example.com" type="email" /></div>
            <label htmlFor="signup-password">Password</label>
            <div className="auth-input"><FiLock /><input id="signup-password" placeholder="Create a password" type="password" /></div>
            <button className="button button-primary button-full auth-submit" type="submit">
              Create account <FiArrowRight />
            </button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </section>
    </main>
  );
}
