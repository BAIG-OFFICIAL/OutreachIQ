import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const BRAND = "OutreachIQ";

const FEATURES = [
  ["Lead upload", "Import Excel or CSV files. Names, emails, companies, job titles and more are organized for you."],
  ["AI email writing", "A unique email for each lead, based on their details and your offer."],
  ["AI subject lines", "Suggested subjects that match each email."],
  ["Review and approve", "Edit any draft. You approve emails before they are sent."],
  ["Campaigns", "Separate campaigns for each product, audience and lead list."],
  ["Automated follow-ups", "Follow-up emails scheduled for leads who have not replied."],
  ["Lead categories", "New, Contacted, Interested, Not Interested, Follow-up Required and Customer."],
  ["Analytics", "Leads, sent, delivered, bounced, replies and interested leads."],
  ["AI reply help (optional)", "Suggested answers when a lead writes back."],
];

const STEPS = [
  ["Create your account", "Sign up and log in."],
  ["Upload your leads", "Add an Excel or CSV file. It is checked and organized."],
  ["Describe your offer", "Tell the AI what you want to promote."],
  ["Review the drafts", "Read, edit and approve each email."],
  ["Send and follow up", "Emails go out, and non-responders get follow-ups."],
  ["Track results", "See campaign activity on your dashboard."],
];

const STATS = [["Sent", 500], ["Delivered", 482], ["Replies", 46], ["Interested", 18], ["Bounced", 18]];

const DRAFT = "Hi Sara, I saw Northwind is growing its sales team. We help teams like yours reach each lead with a personal email.";

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    const revealWhenVisible = () => {
      const rect = element.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        setSeen(true);
        window.removeEventListener("scroll", revealWhenVisible);
        window.removeEventListener("resize", revealWhenVisible);
        return true;
      }
      return false;
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        window.removeEventListener("scroll", revealWhenVisible);
        window.removeEventListener("resize", revealWhenVisible);
        io.disconnect();
      }
    }, { threshold: 0.15 });
    io.observe(element);

    if (!revealWhenVisible()) {
      window.addEventListener("scroll", revealWhenVisible, { passive: true });
      window.addEventListener("resize", revealWhenVisible);
    }

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", revealWhenVisible);
      window.removeEventListener("resize", revealWhenVisible);
    };
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 motion-reduce:transition-none ${seen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`}>
      {typeof children === "function" ? children(seen) : children}
    </div>
  );
}

function TypingDemo() {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(DRAFT.length);
    const t = setInterval(() => setN((v) => (v > DRAFT.length + 80 ? 0 : v + 1)), 35);
    return () => clearInterval(t);
  }, []);
  const done = n >= DRAFT.length;
  return (
    <div className="lp-float rounded-3xl bg-[var(--surface)] p-6 text-left shadow-[0_30px_60px_rgba(104,65,217,.2)] border border-[var(--border)]">
      <p className="text-sm text-[var(--soft-text)] border-b border-[var(--border)] pb-3">To: Sara at Northwind</p>
      <p className="font-semibold mt-4">Subject: Sara, an idea for Northwind</p>
      <p className="mt-3 leading-7 min-h-[140px]">
        {DRAFT.slice(0, n)}
        {!done && <span className="inline-block w-0.5 h-4 ml-0.5 bg-[var(--purple)] animate-pulse" />}
      </p>
      <span className={`inline-block rounded-full px-4 py-2 text-sm font-semibold transition-colors ${done ? "bg-[var(--purple)] text-[var(--color-text-inverse)]" : "bg-[var(--lavender)] text-[var(--deep)]"}`}>
        {done ? "Ready for your review" : "AI is writing…"}
      </span>
    </div>
  );
}

function FlyingMail() {
  const paths = ["M-60 420 C300 80 700 520 1260 120", "M-60 140 C350 420 800 -40 1260 380", "M-60 560 C400 300 800 640 1260 460"];
  return (
    <svg className="absolute inset-0 w-full h-full motion-reduce:hidden" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {paths.map((d, i) => (
        <g key={d}>
          <path d={d} fill="none" stroke="#C2B4F4" strokeDasharray="4 10" />
          <g>
            <path d="M-14-10H14V10H-14Z M-14-10 0 2 14-10" fill="#fff" stroke="#6841D9" strokeWidth="1.5" />
            <animateMotion dur={`${9 + i * 2}s`} begin={`${i}s`} repeatCount="indefinite" path={d} />
          </g>
        </g>
      ))}
    </svg>
  );
}

const Title = ({ title, text }) => (
  <Reveal className="text-center max-w-2xl mx-auto mb-12">
    <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{title}</h2>
    <p className="mt-4 leading-7 text-[var(--soft-text)]">{text}</p>
  </Reveal>
);

const button = "rounded-xl px-6 py-3 font-semibold transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#8B6AE8]";

export default function LandingPage({ onSignIn }) {
  const navigate = useNavigate();
  const goToSignIn = onSignIn || (() => navigate("/login"));

  return (
    <div className="lp min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans">
      <style>{css}</style>

      <header className="sticky top-0 z-20 bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] backdrop-blur border-b border-[var(--border)]">
        <nav className="max-w-6xl mx-auto flex items-center justify-between px-5 py-3">
          <span className="inline-flex items-center gap-2 text-xl font-bold text-[var(--deep)]">
            <img alt="" className="lp-logo" src="/assets/outreachiq-logo-animation.gif" />
            <span>{BRAND}</span>
          </span>
          <div className="hidden md:flex gap-8 text-[var(--soft-text)]">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#analytics">Analytics</a>
          </div>
          <button onClick={goToSignIn} className={`${button} bg-[var(--purple)] text-[var(--color-text-inverse)] !py-2`}>Sign in</button>
        </nav>
      </header>

      <section className="relative overflow-hidden">
        <FlyingMail />
        <div className="relative max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center px-5 py-20 md:py-28">
          <div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">Personal emails for every lead, written with AI</h1>
            <p className="mt-6 text-lg leading-8 text-[var(--soft-text)]">
              Upload your leads, generate a unique email for each one, approve it, and let follow-ups and tracking run from one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button onClick={goToSignIn} className={`${button} bg-[var(--purple)] text-[var(--color-text-inverse)] shadow-lg`}>Get started</button>
              <a href="#how" className={`${button} bg-[var(--surface)] border border-[var(--border)]`}>See how it works</a>
            </div>
          </div>
          <TypingDemo />
        </div>
      </section>

      <section className="bg-[var(--light)] px-5 py-20">
        <Title title="Generic emails get ignored" text="Writing each email by hand takes hours, follow-ups get missed, and results are hard to track. This system handles the repetitive work while you stay in control." />
      </section>

      <section id="features" className="max-w-6xl mx-auto px-5 py-20 scroll-mt-16">
        <Title title="Everything your outreach needs" text="From the first spreadsheet to the final reply." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(([name, text], i) => (
            <Reveal key={name} delay={(i % 3) * 120}>
              <div className="h-full rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 transition hover:-translate-y-1 hover:border-[var(--purple)] hover:shadow-[0_18px_36px_rgba(104,65,217,.15)]">
                <h3 className="text-lg font-bold text-[var(--deep)]">{name}</h3>
                <p className="mt-2 leading-7 text-[var(--soft-text)]">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how" className="bg-[var(--light)] px-5 py-20 scroll-mt-16">
        <Title title="How it works" text="Six steps from lead list to results." />
        <ol className="max-w-xl mx-auto">
          {STEPS.map(([name, text], i) => (
            <li key={name}>
              <Reveal className="flex gap-5">
                <div className="flex flex-col items-center">
                  <span className="grid place-items-center w-10 h-10 shrink-0 rounded-full bg-[var(--purple)] text-[var(--color-text-inverse)] font-bold">{i + 1}</span>
                  {i < STEPS.length - 1 && <span className="w-0.5 flex-1 bg-[#C2B4F4]" />}
                </div>
                <div className="pb-8">
                  <h3 className="font-bold text-lg">{name}</h3>
                  <p className="text-[var(--soft-text)]">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section id="analytics" className="px-5 py-20 scroll-mt-16">
        <Title title="See how each campaign performs" text="The numbers below are sample data." />
        <Reveal className="max-w-xl mx-auto rounded-3xl bg-[var(--surface)] p-6 border border-[var(--border)] shadow-[0_24px_48px_rgba(104,65,217,.12)]">
          {(seen) => STATS.map(([label, value], i) => (
            <div key={label} className="mb-4">
              <div className="flex justify-between mb-1"><span>{label}</span><strong>{value}</strong></div>
              <div className="h-3 rounded-full bg-[var(--lavender)]">
                <div className="h-full rounded-full bg-gradient-to-r from-[#6841D9] to-[#8B6BEA] transition-all duration-1000"
                  style={{ width: seen ? `${value / 5}%` : "0%", transitionDelay: `${i * 150}ms` }} />
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="lp-gradient px-5 py-20 text-center text-[var(--color-text-inverse)]">
        <Reveal>
          <h2 className="text-3xl md:text-4xl font-bold">Start your first campaign</h2>
          <p className="mt-3 mb-8">Bring your lead list and let AI draft the emails.</p>
          <button onClick={goToSignIn} className={`${button} bg-[var(--surface)] text-[var(--deep)]`}>Sign in to get started</button>
        </Reveal>
      </section>

      <footer className="px-5 py-8 text-center text-sm text-[var(--soft-text)]">
        © {new Date().getFullYear()} {BRAND}. AI-powered email outreach and lead management.
      </footer>
    </div>
  );
}

const css = `
.lp{--purple:#6841D9;--deep:#5632C4;--lavender:#E5E3F5;--light:#F1F0FA;--bg:#F7F6FC;
  --text:#181722;--soft-text:var(--color-text-secondary);--border:#E3E0F0}
html{scroll-behavior:smooth}
.lp-float{animation:lp-float 6s ease-in-out infinite}
.lp-logo{width:44px;height:44px;object-fit:contain}
.lp-gradient{background:linear-gradient(135deg,#5632C4,#6841D9,#7955E8,#5632C4);background-size:300% 300%;animation:lp-shift 12s ease infinite}
@keyframes lp-float{50%{transform:translateY(-12px)}}
@keyframes lp-shift{50%{background-position:100% 100%}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.lp-float,.lp-gradient{animation:none}}
`;
