
import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
} from 'lucide-react';
import type { MetricCardData } from '../../types';

interface MetricCardProps {
  metric: MetricCardData;
}

export default function MetricCard({ metric }: MetricCardProps) {
  const TrendIcon =
    metric.trend === 'up'
      ? ArrowUpRight
      : metric.trend === 'down'
        ? ArrowDownRight
        : Minus;

  return (
    <div className="metric-card">
      <div className="metric-card-top">
        <span className="metric-title">{metric.title}</span>
        <span className={`metric-trend ${metric.trend}`}>
          <TrendIcon size={15} />
          {metric.change}
        </span>
      </div>

      <h2 className="metric-value">{metric.value}</h2>

      <p className="metric-description">
        {metric.description}
      </p>
    </div>
  );
}
