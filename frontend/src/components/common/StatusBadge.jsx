export default function StatusBadge({ status }) {
  const normalized = String(status || 'new').toLowerCase().replaceAll(' ', '_');
  return (
    <span className={`status-badge status-${normalized}`}>
      {normalized.replaceAll('_', ' ')}
    </span>
  );
}
