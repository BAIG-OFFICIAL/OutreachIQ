export default function StatCard({ title, value, note, icon: Icon, tone = 'violet' }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon aria-hidden="true" /></div>
      <div className="stat-copy">
        <span className="stat-title">{title}</span>
        <strong>{value ?? 0}</strong>
        <span className="stat-note">{note}</span>
      </div>
    </article>
  );
}
