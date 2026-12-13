
import { useEffect, useState } from 'react';

import MetricCard from '../components/dashboard/MetricCard';
import MetricsChart from '../components/dashboard/MetricsChart';
import RecentActivity from '../components/dashboard/RecentActivity';

import { getExperiments } from '../services/experimentService';
import { getDatasets } from '../services/datasetService';
import { getEvaluationRuns } from '../services/evaluationRunService';
import { getRegressionReports } from '../services/regressionReportService';

import type {
  MetricCardData,
  EvaluationMetric,
  Activity,
} from '../types';

interface DashboardData {
  metricCards: MetricCardData[];
  evaluationMetrics: EvaluationMetric[];
  recentActivities: Activity[];
}

const emptyDashboardData: DashboardData = {
  metricCards: [],
  evaluationMetrics: [],
  recentActivities: [],
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>(emptyDashboardData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const [experiments, datasets] = await Promise.all([
          getExperiments(),
          getDatasets(),
        ]);

        const experimentNames = Object.fromEntries(
          experiments.map((experiment) => [
            experiment.id,
            experiment.name,
          ])
        );

        const datasetNames = Object.fromEntries(
          datasets.map((dataset) => [
            dataset.id,
            dataset.name,
          ])
        );

        const runs = await getEvaluationRuns(
          experimentNames,
          datasetNames
        );

        const runExperimentNames = Object.fromEntries(
          runs.map((run) => [
            run.id,
            run.experimentName,
          ])
        );

        const reports = await getRegressionReports(
          runExperimentNames
        );

        if (cancelled) return;

        const completedRuns = runs.filter(
          (run) => run.status === 'completed'
        );

        const faithfulnessValues = completedRuns
          .map((run) => run.metrics.faithfulness)
          .filter((value) => Number.isFinite(value));

        const averageFaithfulness =
          faithfulnessValues.length > 0
            ? faithfulnessValues.reduce(
                (total, value) => total + value,
                0
              ) / faithfulnessValues.length
            : null;

        const detectedRegressions = reports.filter(
          (report) => report.status === 'regression'
        ).length;

        const metricCards: MetricCardData[] = [
          {
            title: 'Total Experiments',
            value: String(experiments.length),
            change: 'Live',
            trend: 'neutral',
            description: 'Experiments stored in the database',
          },
          {
            title: 'Evaluation Runs',
            value: String(runs.length),
            change: 'Live',
            trend: 'neutral',
            description: 'Total evaluation runs recorded',
          },
          {
            title: 'Faithfulness Score',
            value:
              averageFaithfulness === null
                ? 'N/A'
                : `${(averageFaithfulness * 100).toFixed(1)}%`,
            change: 'Live',
            trend: 'neutral',
            description: 'Average across completed runs',
          },
          {
            title: 'Detected Regressions',
            value: String(detectedRegressions),
            change: 'Live',
            trend: detectedRegressions > 0 ? 'down' : 'neutral',
            description: 'Reports classified as regressions',
          },
        ];

        const recentCompletedRuns = [...completedRuns]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          )
          .slice(0, 6)
          .reverse();

        const evaluationMetrics: EvaluationMetric[] =
          recentCompletedRuns.map((run, index) => ({
            run: `Run ${index + 1}`,
            faithfulness: run.metrics.faithfulness * 100,
            relevance: run.metrics.answerRelevance * 100,
          }));

        const runActivities: Activity[] = runs.map((run) => ({
          id: `run-${run.id}`,
          title: run.experimentName,
          description:
            run.status === 'completed'
              ? 'Evaluation completed successfully'
              : run.status === 'failed'
                ? 'Evaluation failed'
                : 'Evaluation is in progress',
          status:
            run.status === 'completed'
              ? 'passed'
              : run.status === 'failed'
                ? 'failed'
                : 'running',
          timestamp: run.createdAt,
        }));

        const reportActivities: Activity[] = reports
          .filter(
            (report) =>
              report.status === 'regression' ||
              report.status === 'passed'
          )
          .map((report) => ({
            id: `report-${report.id}`,
            title: report.experimentName,
            description:
              report.status === 'regression'
                ? 'Regression detected in evaluation'
                : 'Regression comparison passed',
            status:
              report.status === 'regression'
                ? 'regression'
                : 'passed',
            timestamp: report.createdAt,
          }));

        const recentActivities = [
          ...runActivities,
          ...reportActivities,
        ]
          .sort(
            (a, b) =>
              new Date(b.timestamp).getTime() -
              new Date(a.timestamp).getTime()
          )
          .slice(0, 6);

        setData({
          metricCards,
          evaluationMetrics,
          recentActivities,
        });
      } catch (err) {
        console.error('Failed to load dashboard:', err);

        if (!cancelled) {
          setError(
            'Unable to load dashboard data. Please check the backend connection and try again.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="page-heading dashboard-heading">
        <div>
          <h1>Overview</h1>
          <p>Loading live dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-heading dashboard-heading">
        <div>
          <h1>Overview</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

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
          Live backend data
        </span>
      </div>

      <section className="metrics-grid">
        {data.metricCards.map((metric) => (
          <MetricCard
            key={metric.title}
            metric={metric}
          />
        ))}
      </section>

      <section className="dashboard-grid">
        <MetricsChart data={data.evaluationMetrics} />
        <RecentActivity activities={data.recentActivities} />
      </section>
    </>
  );
}
