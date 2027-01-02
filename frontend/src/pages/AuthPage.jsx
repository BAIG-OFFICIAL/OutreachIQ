import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const BRAND = "OutreachIQ";

const ROUTES = [
  [[0.04, 0.2], [0.3, -0.02], [0.52, 0.16]],
  [[0.52, 0.16], [0.75, 0.34], [0.95, 0.12]],
  [[0.04, 0.2], [0.02, 0.62], [0.2, 0.86]],
  [[0.2, 0.86], [0.5, 0.66], [0.76, 0.9]],
  [[0.76, 0.9], [1.02, 0.66], [0.95, 0.12]],
];

function EmailBackground({ children }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, frame;

    const point = ([a, b, c], t) =>
      [0, 1].map((k) => ((1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]) * (k ? h : w));

    const envelope = (x, y, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#6841D9";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(x - 13, y - 9, 26, 18);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 13, y - 9);
      ctx.lineTo(x, y + 2);
      ctx.lineTo(x + 13, y - 9);
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, w, h);
      ROUTES.forEach((route, n) => {
        const [sx, sy] = point(route, 0);
        const [bx, by] = [route[1][0] * w, route[1][1] * h];
        const [ex, ey] = point(route, 1);

        ctx.setLineDash([4, 8]);
        ctx.lineDashOffset = -time / 110;
        ctx.strokeStyle = "#C2B4F4";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(bx, by, ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);

        [0, 0.5].forEach((offset) => {
          const t = (time / 11000 + n * 0.23 + offset) % 1;
          if (t < 0.15) {
            ctx.strokeStyle = "#7955E8";
            ctx.globalAlpha = 1 - t / 0.15;
            ctx.beginPath();
            ctx.arc(ex, ey, 7 + t * 180, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          [[sx, sy], [ex, ey]].forEach(([x, y]) => {
            ctx.fillStyle = "#7955E8";
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
          });
          const [x, y] = point(route, t);
          envelope(x, y, Math.min(1, t * 6, (1 - t) * 6));
        });
      });
      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      cancelAnimationFrame(frame);
      draw(still ? 2000 : performance.now());
    };

    const watcher = new ResizeObserver(resize);
    watcher.observe(canvas);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="eb">
      <style>{bgCss}</style>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="eb-content">{children}</div>
    </div>
  );
}

const bgCss = `
.eb{position:relative;overflow:hidden;background:#F7F6FC;color:#181722;min-height:560px}
.eb::before,.eb::after{content:"";position:absolute;width:520px;height:520px;border-radius:50%;
  background:radial-gradient(circle,rgba(139,107,234,.28),transparent 70%);animation:eb-drift 14s ease-in-out infinite alternate}
.eb::before{top:-180px;left:-160px}
.eb::after{bottom:-200px;right:-140px;animation-delay:-7s}
.eb canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.85}
.eb-content{position:relative;z-index:1}
@keyframes eb-drift{to{transform:translate(90px,60px) scale(1.15)}}
@media(prefers-reduced-motion:reduce){.eb::before,.eb::after{animation:none}}
`;

function Field({ id, label, children, ...props }) {
  return (
    <div className="sp-field">
      <input id={id} placeholder=" " required {...props} />
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

export default function AuthPage() {
  const { user, ready, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [forgotNotice, setForgotNotice] = useState("");

  if (ready && user) return <Navigate replace to="/dashboard" />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setForgotNotice("");
    try {
      await login(email, password);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not sign you in. Check your details and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="sp">
      <style>{css}</style>
      <EmailBackground>
        <div className="sp-center">
          <form onSubmit={submit} className="sp-form">
            <button type="button" onClick={() => navigate("/")} className="sp-link sp-start">Back to home</button>
            <p className="sp-brand">
              <img alt="" className="sp-logo" src="/assets/outreachiq-logo-animation.gif" />
              <span>{BRAND}</span>
            </p>
            <h1>Welcome back</h1>
            <p className="sp-muted">Sign in to continue to your campaigns.</p>
            <Field id="email" label="Email address" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Field id="password" label="Password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}>
              <button type="button" className="sp-link sp-show" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
            </Field>

            <button type="button" onClick={() => setForgotNotice("Password reset is not available in this demo.")} className="sp-link sp-end">Forgot password?</button>
            <p role="status" className="sp-forgot">{forgotNotice}</p>
            <button type="submit" disabled={busy || !ready} className="sp-submit">{busy ? "Signing in…" : "Sign in"}</button>
            <p role="alert" className="sp-error">{message}</p>
            <p className="sp-bottom">New here? <button type="button" onClick={() => navigate("/signup")} className="sp-link">Create an account</button></p>
          </form>
        </div>
      </EmailBackground>
    </main>
  );
}

const css = `
.sp{width:100%;font-family:'DM Sans',system-ui,sans-serif;text-align:left}
.sp .eb{min-height:100vh}
.sp *{box-sizing:border-box}
.sp-center{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:32px 16px}
.sp-form{width:100%;max-width:448px;display:flex;flex-direction:column;padding:36px 32px;border-radius:32px;
  background:rgba(255,255,255,.5);backdrop-filter:blur(8px);border:1px solid #E3E0F0;
  box-shadow:0 30px 70px -20px rgba(86,50,196,.28);animation:sp-rise .9s cubic-bezier(.2,.7,.2,1) both}
.sp-form>*{animation:sp-rise .8s ease-out both;animation-delay:.3s}
.sp-form>:nth-child(-n+3){animation-delay:.15s}
.sp-brand,.sp h1{font-family:Fraunces,Georgia,serif;font-weight:500;color:#181722}
.sp-brand{display:flex;align-items:center;gap:10px;font-size:22px;margin:0 0 20px;color:#5632C4}
.sp-logo{width:44px;height:44px;object-fit:contain}
.sp h1{font-size:clamp(36px,8vw,48px);line-height:1.1;margin:0}
.sp-muted{color:var(--color-text-secondary);margin:12px 0 16px}
.sp-field{position:relative;margin-bottom:16px}
.sp-field input{width:100%;height:64px;padding:24px 72px 8px 18px;font:inherit;color:#181722;background:#fff;
  border:1px solid #E3E0F0;border-radius:18px;outline:none;transition:border-color .3s,box-shadow .3s}
.sp-field input:focus{border-color:#6841D9;box-shadow:0 0 0 4px rgba(139,106,232,.22)}
.sp-field label{position:absolute;left:19px;top:21px;color:var(--color-text-secondary);pointer-events:none;transition:.25s}
.sp-field input:focus+label,.sp-field input:not(:placeholder-shown)+label{top:9px;font-size:12px;color:#6841D9}
.sp .sp-link{background:none;border:0;padding:0;font:inherit;font-weight:600;color:#6841D9;cursor:pointer}
.sp .sp-link:hover{text-decoration:underline}
.sp .sp-show{position:absolute;right:18px;top:21px}
.sp-start{align-self:flex-start;margin-bottom:16px!important}
.sp-end{align-self:flex-end}
.sp-forgot{min-height:20px;margin:6px 0 0;color:var(--color-text-secondary);font-size:12px;text-align:right}
.sp .sp-submit{position:relative;overflow:hidden;margin-top:12px;height:64px;border:0;border-radius:18px;font:inherit;font-size:18px;font-weight:700;
  color:#fff;background:#6841D9;cursor:pointer;transition:transform .3s,box-shadow .3s}
.sp .sp-submit:hover{transform:translateY(-2px);box-shadow:0 16px 30px -10px rgba(86,50,196,.6)}
.sp-submit:disabled{opacity:.7}
.sp-submit::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.25),transparent 65%);
  transform:translateX(-100%);animation:sp-sheen 5s ease-in-out infinite}
.sp button:focus-visible{outline:3px solid #8B6AE8;outline-offset:3px}
.sp-error{min-height:20px;margin:10px 0;color:#E25C72;font-size:14px;text-align:center}
.sp-bottom{margin:0;text-align:center;color:var(--color-text-secondary)}
@keyframes sp-rise{from{opacity:0;transform:translateY(16px)}}
@keyframes sp-sheen{55%,100%{transform:translateX(100%)}}
@media(prefers-reduced-motion:reduce){.sp *,.sp *::after{animation:none!important;transition:none!important}}
`;
