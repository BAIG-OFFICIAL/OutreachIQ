import { FiAlertCircle, FiCheckCircle, FiX } from 'react-icons/fi';

export default function Notice({ notice, onDismiss }) {
  if (!notice) return null;
  const Icon = notice.type === 'success' ? FiCheckCircle : FiAlertCircle;
  return (
    <div className={`notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
      <Icon aria-hidden="true" />
      <span>{notice.text}</span>
      {onDismiss && (
        <button aria-label="Dismiss notification" onClick={onDismiss} type="button">
          <FiX />
        </button>
      )}
    </div>
  );
}
