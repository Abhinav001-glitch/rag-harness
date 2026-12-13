
import {
  CheckCircle2,
  AlertTriangle,
  Clock3,
  XCircle,
} from 'lucide-react';

import type { Activity } from '../../types';

interface RecentActivityProps {
  activities: Activity[];
}

const statusConfig = {
  passed: {
    label: 'Passed',
    icon: CheckCircle2,
  },
  regression: {
    label: 'Regression',
    icon: AlertTriangle,
  },
  running: {
    label: 'Running',
    icon: Clock3,
  },
  failed: {
    label: 'Failed',
    icon: XCircle,
  },
};

function formatTimestamp(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  return date.toLocaleString();
}

export default function RecentActivity({
  activities,
}: RecentActivityProps) {
  return (
    <div className="dashboard-panel activity-panel">
      <div className="panel-heading">
        <div>
          <h3>Recent Activity</h3>
          <p>Latest platform events</p>
        </div>

        <span className="chart-label">Recent</span>
      </div>

      <div className="activity-list">
        {activities.length === 0 ? (
          <div className="empty-state">
            No recent activity available yet.
          </div>
        ) : (
          activities.map((activity) => {
            const config = statusConfig[activity.status];
            const Icon = config.icon;

            return (
              <div className="activity-item" key={activity.id}>
                <div className={`activity-icon ${activity.status}`}>
                  <Icon size={17} />
                </div>

                <div className="activity-info">
                  <h4>{activity.title}</h4>
                  <p>{activity.description}</p>
                  <span>
                    {formatTimestamp(activity.timestamp)}
                  </span>
                </div>

                <span className={`activity-status ${activity.status}`}>
                  {config.label}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
