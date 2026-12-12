
interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge ${status.toLowerCase()}`}>
      <span className="status-badge-dot" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
