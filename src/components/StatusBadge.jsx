import './StatusBadge.css';

const StatusBadge = ({ status }) => {
  const statusClass = status?.toLowerCase().replace(/\s+/g, '-') || 'available';

  return (
    <span className={`status-badge status-${statusClass}`} id={`status-badge-${statusClass}`}>
      <span className="status-dot" />
      {status || 'Available'}
    </span>
  );
};

export default StatusBadge;
