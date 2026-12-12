
import MetricCard from '../components/dashboard/MetricCard';
import MetricsChart from '../components/dashboard/MetricsChart';
import RecentActivity from '../components/dashboard/RecentActivity';

import { metricCards } from '../data/mockData';

export default function Dashboard() {
  return (
    <>
      <div className="page-heading dashboard-heading">
        <div>
          <h1>Overview</h1>
          <p>
            Monitor your RAG experiments, evaluation performance
            and regression activity.
          </p>
        </div>

        <span className="mock-data-label">
          Demonstration data
        </span>
      </div>

      <section className="metrics-grid">
        {metricCards.map((metric) => (
          <MetricCard
            key={metric.title}
            metric={metric}
          />
        ))}
      </section>

      <section className="dashboard-grid">
        <MetricsChart />
        <RecentActivity />
      </section>
    </>
  );
}