
import { useEffect, useMemo, useState } from 'react';
import type { EvaluationRun, RegressionReport } from '../types';

import StatusBadge from '../components/common/StatusBadge';

import { getExperiments } from '../services/experimentService';
import { getDatasets } from '../services/datasetService';
import { getEvaluationRuns } from '../services/evaluationRunService';
import {
  createRegressionReport,
  getRegressionReports,
} from '../services/regressionReportService';

function RegressionReports() {
  const [reports, setReports] = useState<RegressionReport[]>([]);
  const [runs, setRuns] = useState<EvaluationRun[]>([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedReport, setSelectedReport] =
    useState<RegressionReport | null>(null);

  const [baselineRunId, setBaselineRunId] = useState('');
  const [candidateRunId, setCandidateRunId] = useState('');

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [createError, setCreateError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadReports = async (
    experimentNamesByRunId: Record<string, string>
  ) => {
    const backendReports = await getRegressionReports(
      experimentNamesByRunId
    );

    setReports(backendReports);
  };

  useEffect(() => {
    const loadData = async () => {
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

        const evaluationRuns = await getEvaluationRuns(
          experimentNames,
          datasetNames
        );

        setRuns(evaluationRuns);

        const experimentNamesByRunId: Record<string, string> = {};

        evaluationRuns.forEach((run) => {
          experimentNamesByRunId[run.id] = run.experimentName;
        });

        await loadReports(experimentNamesByRunId);
      } catch (err) {
        console.error('Failed to load regression reports:', err);

        setError(
          'Unable to load regression reports. Check that the backend is running and try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const completedRuns = useMemo(
    () => runs.filter((run) => run.status === 'completed'),
    [runs]
  );

  const baselineRun = completedRuns.find(
    (run) => run.id === baselineRunId
  );

  const candidateOptions = useMemo(
    () =>
      completedRuns.filter(
        (run) =>
          run.datasetId === baselineRun?.datasetId &&
          run.id !== baselineRunId
      ),
    [completedRuns, baselineRun, baselineRunId]
  );

  const handleBaselineChange = (runId: string) => {
    setBaselineRunId(runId);
    setCandidateRunId('');
    setCreateError('');
    setSuccessMessage('');
  };

  const handleCreateReport = async () => {
    if (!baselineRunId || !candidateRunId) {
      setCreateError('Please select both evaluation runs.');
      return;
    }

    if (baselineRunId === candidateRunId) {
      setCreateError('Baseline and candidate runs must be different.');
      return;
    }

    setCreating(true);
    setCreateError('');
    setSuccessMessage('');

    try {
      await createRegressionReport({
        baselineEvaluationRunId: baselineRunId,
        candidateEvaluationRunId: candidateRunId,
      });

      const experimentNamesByRunId: Record<string, string> = {};

      runs.forEach((run) => {
        experimentNamesByRunId[run.id] = run.experimentName;
      });

      await loadReports(experimentNamesByRunId);

      setSuccessMessage('Regression report generated successfully.');
      setBaselineRunId('');
      setCandidateRunId('');
    } catch (err) {
      console.error('Failed to generate regression report:', err);

      setCreateError(
        'Unable to generate the report. Check that both runs are completed and use the same dataset.'
      );
    } finally {
      setCreating(false);
    }
  };

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        report.id.toLowerCase().includes(searchTerm) ||
        report.evaluationRunId.toLowerCase().includes(searchTerm) ||
        (report.baselineEvaluationRunId ?? '')
          .toLowerCase()
          .includes(searchTerm) ||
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
    precisionAtK: 'Precision@5',
    'precision@5': 'Precision@5',
    recallAtK: 'Recall@5',
    'recall@5': 'Recall@5',
    mrr: 'Mean Reciprocal Rank',
    ndcg: 'NDCG@5',
    'ndcg@5': 'NDCG@5',
    faithfulness: 'Faithfulness',
    answerRelevance: 'Answer Relevance',
    answer_relevance: 'Answer Relevance',
    answerCorrectness: 'Answer Correctness',
    answer_correctness: 'Answer Correctness',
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
            <p>
              Track quality-gate results and identify performance regressions.
            </p>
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
            Compare evaluation runs and identify quality degradation.
          </p>
        </div>
      </div>

      {/* Generate Regression Report */}
      <div className="section-card">
        <div className="section-heading">
          <div>
            <h2>Generate Regression Report</h2>
            <p>
              Compare two completed evaluation runs using the same dataset.
            </p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="baseline-run">Baseline Evaluation Run</label>

            <select
              id="baseline-run"
              value={baselineRunId}
              onChange={(event) =>
                handleBaselineChange(event.target.value)
              }
            >
              <option value="">Select baseline run</option>

              {completedRuns.map((run) => (
                <option key={run.id} value={run.id}>
                  {run.experimentName} — {run.id.slice(0, 8)} —{' '}
                  {run.datasetName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="candidate-run">
              Candidate Evaluation Run
            </label>

            <select
              id="candidate-run"
              value={candidateRunId}
              onChange={(event) => {
                setCandidateRunId(event.target.value);
                setCreateError('');
                setSuccessMessage('');
              }}
              disabled={!baselineRunId || candidateOptions.length === 0}
            >
              <option value="">Select candidate run</option>

              {candidateOptions.map((run) => (
                <option key={run.id} value={run.id}>
                  {run.experimentName} — {run.id.slice(0, 8)} —{' '}
                  {run.datasetName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {baselineRun && (
          <p className="report-empty">
            Dataset: <strong>{baselineRun.datasetName}</strong>
            {' '}| Candidate runs are restricted to this dataset.
          </p>
        )}

        {baselineRunId && candidateOptions.length === 0 && (
          <p className="report-empty">
            No other completed evaluation runs are available for this dataset.
          </p>
        )}

        {createError && (
          <p className="report-empty">{createError}</p>
        )}

        {successMessage && (
          <p className="metric-positive">{successMessage}</p>
        )}

        <button
          className="primary-button"
          onClick={handleCreateReport}
          disabled={
            creating ||
            !baselineRunId ||
            !candidateRunId ||
            candidateOptions.length === 0
          }
        >
          {creating ? 'Generating Report...' : 'Generate Report'}
        </button>
      </div>

      {/* Report Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Reports</span>
          <h2>{reports.length}</h2>
          <span className="stat-description">Stored reports</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Passed</span>
          <h2>{passedCount}</h2>
          <span className="stat-description">
            No detected regressions
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Regressions</span>
          <h2>{regressionCount}</h2>
          <span className="stat-description">
            Quality degradation detected
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Incomplete</span>
          <h2>{incompleteCount}</h2>
          <span className="stat-description">
            Some metrics could not be compared
          </span>
        </div>
      </div>

      {/* Report History */}
      <div className="section-card">
        <div className="section-heading">
          <div>
            <h2>Report History</h2>
            <p>
              Review regression checks for individual evaluation runs.
            </p>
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

      {/* Report Details Modal */}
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
                <span>Baseline Run</span>
                <strong>
                  {selectedReport.baselineEvaluationRunId ?? 'Not available'}
                </strong>
              </div>

              <div>
                <span>Candidate Run</span>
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
                        <th>Candidate</th>
                        <th>Change</th>
                      </tr>
                    </thead>

                    <tbody>
                      {Object.entries(selectedReport.comparisons)
                        .filter(([key]) => key !== '_metadata')
                        .map(([key, comparison]) => {
                          const notCompared =
                            comparison.status === 'not_compared';

                          return (
                            <tr key={key}>
                              <td>{metricLabels[key] ?? key}</td>

                              {notCompared ? (
                                <td colSpan={3}>
                                  <span className="report-empty">
                                    Not compared —{' '}
                                    {comparison.reason ??
                                      'Metric unavailable.'}
                                  </span>
                                </td>
                              ) : (
                                <>
                                  <td>
                                    {comparison.baseline !== undefined
                                      ? formatPercentage(comparison.baseline)
                                      : '—'}
                                  </td>

                                  <td>
                                    {comparison.current !== undefined
                                      ? formatPercentage(comparison.current)
                                      : '—'}
                                  </td>

                                  <td
                                    className={
                                      (comparison.change ?? 0) > 0
                                        ? 'metric-positive'
                                        : (comparison.change ?? 0) < 0
                                          ? 'metric-negative'
                                          : ''
                                    }
                                  >
                                    {comparison.change !== undefined
                                      ? formatChange(comparison.change)
                                      : '—'}
                                  </td>
                                </>
                              )}
                            </tr>
                          );
                        })}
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
                    <li key={index}>
                      {metricLabels[item] ?? item}
                    </li>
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
                    <li key={index}>
                      {metricLabels[item] ?? item}
                    </li>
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
