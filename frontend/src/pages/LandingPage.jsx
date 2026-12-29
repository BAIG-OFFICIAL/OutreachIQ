import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiBarChart2,
  FiCommand,
  FiLayers,
  FiMail,
  FiMessageCircle,
  FiPlay,
  FiShield,
  FiTarget,
  FiUsers,
  FiZap,
} from 'react-icons/fi';
import HeroWebGL from '../components/landing/HeroWebGL';
import Reveal from '../components/landing/Reveal';
import '../styles/LandingPage.css';

const FEATURES = [
  {
    icon: FiUsers,
    title: 'Lead workspace',
    text: 'Import, search, organize and validate leads without losing context.',
  },
  {
    icon: FiTarget,
    title: 'Campaign control',
    text: 'Build campaigns, choose audiences and keep every stage visible.',
  },
  {
    icon: FiMail,
    title: 'Email studio',
    text: 'Shape thoughtful outreach drafts and review them before sending.',
  },
  {
    icon: FiMessageCircle,
    title: 'Reply follow-up',
    text: 'Track replies, follow-ups and customer moments in one timeline.',
  },
  {
    icon: FiBarChart2,
    title: 'Clear analytics',
    text: 'Understand campaign movement with simple, useful performance signals.',
  },
  {
    icon: FiZap,
    title: 'AI-ready workflow',
    text: 'A focused foundation for personalization and smarter outreach later.',
  },
];

const WORKFLOW = [
  ['01', 'Collect', 'Bring leads into one organized workspace.', FiUsers],
  ['02', 'Shape', 'Create campaigns and thoughtful email drafts.', FiLayers],
  ['03', 'Review', 'Keep every draft and follow-up visible before action.', FiShield],
  ['04', 'Learn', 'Use replies and analytics to improve the next move.', FiBarChart2],
];

export default function LandingPage() {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <Link className="landing-brand" to="/">
          <span className="brand-mark"><FiCommand /></span>
          <span className="brand-name">Outreach<span>IQ</span></span>
        </Link>
        <nav aria-label="Landing navigation" className="landing-nav">
          <a href="#features">Features</a>
          <a href="#workflow">Workflow</a>
          <a href="#preview">Preview</a>
        </nav>
        <div className="landing-actions">
          <Link className="landing-login" to="/login">Sign in</Link>
          <Link className="button button-primary" to="/signup">Create account <FiArrowRight /></Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-grid landing-hero-grid">
          <Reveal className="landing-hero-copy" delay={80}>
            <span className="landing-kicker"><FiZap /> A calmer way to grow relationships</span>
            <h1>Outreach that feels <em>human.</em></h1>
            <p>
              OutreachIQ brings every lead, campaign, draft and reply into one focused workspace—
              so your team can move from first contact to real conversation without the busywork.
            </p>
            <div className="landing-hero-actions">
              <Link className="button button-primary landing-primary" to="/login">
                Open the workspace <FiArrowRight />
              </Link>
              <a className="landing-secondary" href="#preview">
                <FiPlay /> See the workflow
              </a>
            </div>
            <div className="landing-proof">
              <span>Frontend preview</span>
              <span>Dummy sign-in</span>
              <span>All existing tools</span>
            </div>
          </Reveal>

          <div className="landing-hero-visual hero-visual-enter">
            <div className="hero-webgl-shell">
              <HeroWebGL />
              <div className="hero-webgl-label">
                <span>Live workflow</span>
                <strong>Lead → conversation</strong>
              </div>
            </div>
            <div className="hero-workflow-card">
              <div className="hero-card-top">
                <span>WORKSPACE / LIVE</span>
                <i />
              </div>
              <div className="hero-card-title">
                <div><small>ACTIVE CAMPAIGN</small><strong>Thoughtful follow-up</strong></div>
                <span>18% reply</span>
              </div>
              <div className="hero-flow">
                <span><FiUsers /><b>148 leads</b></span>
                <i />
                <span><FiMail /><b>24 replies</b></span>
                <i />
                <span><FiMessageCircle /><b>Follow-up</b></span>
              </div>
              <div className="hero-card-footer">
                <span><i /> Campaign on track</span>
                <span>View workspace <FiArrowRight /></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-trust" aria-label="OutreachIQ capabilities">
        <div className="landing-grid trust-grid">
          <span>LEAD MANAGEMENT</span>
          <span>CAMPAIGN CONTROL</span>
          <span>EMAIL DRAFTS</span>
          <span>FOLLOW-UP QUEUES</span>
          <span>REPLY TRACKING</span>
        </div>
      </section>

      <section className="landing-feature-strip" id="features">
        <div className="landing-grid">
          <Reveal className="landing-section-heading feature-heading">
            <span className="eyebrow">ONE FOCUSED WORKSPACE</span>
            <h2>Less switching.<br />More meaningful work.</h2>
          </Reveal>
          <Reveal className="landing-section-intro" delay={100}>
            <p>
              OutreachIQ keeps the full outreach workflow visible, so every decision has context
              and every conversation has a clear next step.
            </p>
          </Reveal>
        </div>
        <div className="landing-grid landing-feature-grid">
          {FEATURES.map(({ icon: Icon, title, text }, index) => (
            <Reveal className="landing-feature-card" delay={index * 70} key={title}>
              <span className="feature-index">0{index + 1}</span>
              <span className="feature-icon"><Icon /></span>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="feature-link">Explore <FiArrowRight /></span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="landing-workflow" id="workflow">
        <div className="landing-grid workflow-grid">
          <Reveal className="workflow-copy">
            <span className="eyebrow">A CLEARER FLOW</span>
            <h2>From first lead to next conversation.</h2>
            <p>
              A simple, connected rhythm replaces scattered tabs and disconnected notes.
              You always know what happened, what needs attention, and what comes next.
            </p>
            <Link className="landing-secondary" to="/login">Open the workflow <FiArrowRight /></Link>
          </Reveal>
          <div className="workflow-list">
            {WORKFLOW.map(([number, title, text, Icon], index) => (
              <Reveal className="workflow-row" delay={index * 90} key={number}>
                <span className="workflow-number">{number}</span>
                <span className="workflow-icon"><Icon /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
                <FiArrowRight className="workflow-arrow" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-preview" id="preview">
        <div className="landing-grid preview-grid">
          <Reveal className="preview-copy">
            <span className="eyebrow">FRONTEND PREVIEW</span>
            <h2>Your outreach workspace,<br />ready to explore.</h2>
            <p>
              Sign in with the demo credentials and move through leads, campaigns, email drafts,
              follow-ups, replies and analytics.
            </p>
            <div className="preview-actions">
              <Link className="button button-primary" to="/login">Sign in to preview <FiArrowRight /></Link>
              <Link className="landing-secondary" to="/signup">Create account <FiArrowRight /></Link>
            </div>
          </Reveal>
          <Reveal className="preview-window" delay={120}>
            <div className="preview-window-bar"><span /><span /><span /><b>OutreachIQ workspace</b></div>
            <div className="preview-window-body">
              <aside><FiCommand /><FiUsers /><FiTarget /><FiMail /><FiBarChart2 /></aside>
              <div>
                <small>WORKSPACE OVERVIEW</small>
                <strong>Good to see you, Demo.</strong>
                <div className="preview-metrics">
                  <span><b>148</b><small>Total leads</small></span>
                  <span><b>24</b><small>Replies</small></span>
                  <span><b>18%</b><small>Reply rate</small></span>
                </div>
                <div className="preview-chart"><i /><i /><i /><i /><i /><i /></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="landing-footer">
        <Link className="landing-brand" to="/">
          <span className="brand-mark"><FiCommand /></span>
          <span className="brand-name">Outreach<span>IQ</span></span>
        </Link>
        <span>Thoughtful outreach, built around relationships.</span>
      </footer>
    </main>
  );
}
