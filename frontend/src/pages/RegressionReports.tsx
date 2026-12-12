
import { useEffect, useMemo, useState } from 'react';
import type { RegressionReport } from '../types';
import StatusBadge from '../components/common/StatusBadge';

import { getExperiments } from '../services/experimentService';
import { getDatasets } from '../services/datasetService';
import { getEvaluationRuns } from '../services/evaluationRunService';
import { getRegressionReports } from '../services/regressionReportService';

function RegressionReports() {
  const [reports, setReports] = useState<RegressionReport[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReport, setSelectedReport] =
    useState<RegressionReport | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);
        setError('');

        const [experiments, datasets] = await Promise.all([
          getExperiments(),
          getDatasets(),
        ]);

        const experimentNames: Record<string, string> = {};
        const datasetNames: Record<string, string> = {};

        experiments.forEach((experiment) => {
          experimentNames[experiment.id] = experiment.name;
        });

        datasets.forEach((dataset) => {
          datasetNames[dataset.id] = dataset.name;
        });

        const runs = await getEvaluationRuns(
          experimentNames,
          datasetNames
        );

        const experimentNamesByRunId: Record<string, string> = {};

        runs.forEach((run) => {
          experimentNamesByRunId[run.id] = run.experimentName;
        });

        const backendReports = await getRegressionReports(
          experimentNamesByRunId
        );

        setReports(backendReports);
      } catch (err) {
        console.error('Failed to load regression reports:', err);
        setError(
          'Unable to load regression reports. Check that the backend is running and try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        report.id.toLowerCase().includes(searchTerm) ||
        report.evaluationRunId.toLowerCase().includes(searchTerm) ||
        report.experimentName.toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === 'all' || report.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  const passedCount = reports.filter(
    (report) => report.status === 'passed'
  ).length;

  const regressionCount = reports.filter(
    (report) => report.status === 'regression'
  ).length;

  const incompleteCount = reports.filter(
    (report) => report.status === 'incomplete'
  ).length;

  const metricLabels: Record<string, string> = {
    precisionAtK: 'Precision@K',
    recallAtK: 'Recall@K',
    mrr: 'MRR',
    ndcg: 'NDCG',
    faithfulness: 'Faithfulness',
    answerRelevance: 'Answer Relevance',
  };

  const formatPercentage = (value: number) =>
    `${(value * 100).toFixed(1)}%`;

  const formatChange = (value: number) => {
    const percentage = `${Math.abs(value * 100).toFixed(1)}%`;

    if (value > 0) return `+${percentage}`;
    if (value < 0) return `-${percentage}`;

    return '0.0%';
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="section-card">
          <p>Loading regression reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="page-heading">
          <div>
            <h1>Regression Reports</h1>
            <p>Track quality-gate results and identify performance regressions.</p>
          </div>
        </div>

        <div className="section-card">
          <p className="report-empty">{error}</p>
          <button
            className="secondary-button"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Regression Reports</h1>
          <p>
            Track quality-gate results and identify performance regressions.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Reports</span>
          <h2>{reports.length}</h2>
          <span className="stat-description">Stored reports</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Passed</span>
          <h2>{passedCount}</h2>
          <span className="stat-description">No detected regressions</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Regressions</span>
          <h2>{regressionCount}</h2>
          <span className="stat-description">Quality degradation detected</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Incomplete</span>
          <h2>{incompleteCount}</h2>
          <span className="stat-description">Awaiting evaluation results</span>
        </div>
      </div>

      <div className="section-card">
        <div className="section-heading">
          <div>
            <h2>Report History</h2>
            <p>Review regression checks for individual evaluation runs.</p>
          </div>
        </div>

        <div className="toolbar">
          <input
            type="text"
            placeholder="Search reports, runs or experiments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="passed">Passed</option>
            <option value="regression">Regression</option>
            <option value="incomplete">Incomplete</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Report ID</th>
                <th>Evaluation Run</th>
                <th>Experiment</th>
                <th>Status</th>
                <th>Regressions</th>
                <th>Improvements</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td className="table-id">{report.id}</td>
                  <td>{report.evaluationRunId}</td>
                  <td>{report.experimentName}</td>
                  <td>
                    <StatusBadge status={report.status} />
                  </td>
                  <td>{report.regressions.length}</td>
                  <td>{report.improvements.length}</td>
                  <td>
                    {new Date(report.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <button
                      className="text-button"
                      onClick={() => setSelectedReport(report)}
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty-state">
                    No regression reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedReport && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="modal-content regression-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Regression Report</h2>
                <p>{selectedReport.id}</p>
              </div>

              <button
                className="close-button"
                onClick={() => setSelectedReport(null)}
              >
                ×
              </button>
            </div>

            <div className="report-overview">
              <div>
                <span>Evaluation Run</span>
                <strong>{selectedReport.evaluationRunId}</strong>
              </div>

              <div>
                <span>Experiment</span>
                <strong>{selectedReport.experimentName}</strong>
              </div>

              <div>
                <span>Report Status</span>
                <StatusBadge status={selectedReport.status} />
              </div>

              <div>
                <span>Generated</span>
                <strong>
                  {new Date(selectedReport.createdAt).toLocaleString()}
                </strong>
              </div>
            </div>

            <div className="modal-section">
              <h3>Metric Comparison</h3>

              {Object.keys(selectedReport.comparisons).length > 0 ? (
                <div className="table-wrapper">
                  <table className="data-table comparison-table">
                    <thead>
                      <tr>
                        <th>Metric</th>
                        <th>Baseline</th>
                        <th>Current</th>
                        <th>Change</th>
                      </tr>
                    </thead>

                    <tbody>
                      {Object.entries(selectedReport.comparisons).map(
                        ([key, comparison]) => (
                          <tr key={key}>
                            <td>{metricLabels[key] ?? key}</td>
                            <td>{formatPercentage(comparison.baseline)}</td>
                            <td>{formatPercentage(comparison.current)}</td>
                            <td
                              className={
                                comparison.change > 0
                                  ? 'metric-positive'
                                  : comparison.change < 0
                                    ? 'metric-negative'
                                    : ''
                              }
                            >
                              {formatChange(comparison.change)}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="report-empty">
                  No metric comparisons are available for this report.
                </p>
              )}
            </div>

            <div className="modal-section">
              <h3>Detected Regressions</h3>

              {selectedReport.regressions.length > 0 ? (
                <ul className="report-findings regression-findings">
                  {selectedReport.regressions.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="report-empty">
                  No regressions recorded.
                </p>
              )}
            </div>

            <div className="modal-section">
              <h3>Improvements</h3>

              {selectedReport.improvements.length > 0 ? (
                <ul className="report-findings improvement-findings">
                  {selectedReport.improvements.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="report-empty">
                  No improvements recorded.
                </p>
              )}
            </div>

            <div className="modal-footer">
              <button
                className="secondary-button"
                onClick={() => setSelectedReport(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RegressionReports;