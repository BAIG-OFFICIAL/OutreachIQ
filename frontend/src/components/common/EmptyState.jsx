export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{Icon && <Icon aria-hidden="true" />}</div>
      <strong>{title}</strong>
      {description && <span>{description}</span>}
      {action}
    </div>
  );
}
