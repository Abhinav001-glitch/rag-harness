
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

import type { EvaluationMetric } from '../../types';

interface MetricsChartProps {
  data: EvaluationMetric[];
}

export default function MetricsChart({ data }: MetricsChartProps) {
  return (
    <div className="dashboard-panel chart-panel">
      <div className="panel-heading">
        <div>
          <h3>Evaluation Performance</h3>
          <p>Faithfulness and answer relevance across recent runs</p>
        </div>

        <span className="chart-label">Last 6 runs</span>
      </div>

      <div className="chart-container">
        {data.length === 0 ? (
          <div className="empty-state">
            No completed evaluation runs available yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 15, right: 15, left: -15, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#252b39"
                vertical={false}
              />

              <XAxis
                dataKey="run"
                stroke="#8991a3"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, 100]}
                stroke="#8991a3"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  background: '#171d2a',
                  border: '1px solid #303849',
                  borderRadius: '8px',
                  color: '#e8eaf0',
                }}
                formatter={(value) => [
                  `${Number(value).toFixed(1)}%`,
                ]}
              />

              <Legend />

              <Line
                type="monotone"
                dataKey="faithfulness"
                name="Faithfulness"
                stroke="#8b7cff"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />

              <Line
                type="monotone"
                dataKey="relevance"
                name="Answer Relevance"
                stroke="#39c995"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}