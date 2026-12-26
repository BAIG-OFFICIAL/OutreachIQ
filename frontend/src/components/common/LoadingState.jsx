import { FiLoader } from 'react-icons/fi';

export default function LoadingState({ label = 'Loading…' }) {
  return (
    <div aria-busy="true" aria-live="polite" className="loading-state" role="status">
      <FiLoader className="spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
