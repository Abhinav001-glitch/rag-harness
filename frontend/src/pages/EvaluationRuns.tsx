
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus } from 'lucide-react';

import type {
  EvaluationRun,
  Experiment,
  EvaluationDataset,
} from '../types';

import StatusBadge from '../components/common/StatusBadge';

import {
  getEvaluationRuns,
  createEvaluationRun,
} from '../services/evaluationRunService';

import { getExperiments } from '../services/experimentService';
import { getDatasets } from '../services/datasetService';

function EvaluationRuns() {
  const [runs, setRuns] = useState<EvaluationRun[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [datasets, setDatasets] = useState<EvaluationDataset[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedRun, setSelectedRun] =
    useState<EvaluationRun | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [experimentId, setExperimentId] = useState('');
  const [datasetId, setDatasetId] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [experimentData, datasetData] = await Promise.all([
        getExperiments(),
        getDatasets(),
      ]);

      setExperiments(experimentData);
      setDatasets(datasetData);

      const experimentNames = Object.fromEntries(
        experimentData.map((item) => [item.id, item.name])
      );

      const datasetNames = Object.fromEntries(
        datasetData.map((item) => [item.id, item.name])
      );

      const runData = await getEvaluationRuns(
        experimentNames,
        datasetNames
      );

      setRuns(runData);
    } catch (err) {
      console.error('Failed to load evaluation runs:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load evaluation runs.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadData();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadData]);

  const filteredRuns = useMemo(() => {
    return runs.filter((run) => {
      const matchesSearch =
        run.id.toLowerCase().includes(search.toLowerCase()) ||
        run.experimentName.toLowerCase().includes(search.toLowerCase()) ||
        run.datasetName.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || run.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [runs, search, statusFilter]);

  const completedRuns = runs.filter(
    (run) => run.status === 'completed'
  ).length;

  const runningRuns = runs.filter(
    (run) => run.status === 'running'
  ).length;

  const failedRuns = runs.filter(
    (run) => run.status === 'failed'
  ).length;

  const averageMetric = (
    metric: keyof EvaluationRun['metrics']
  ) => {
    const completed = runs.filter(
      (run) => run.status === 'completed'
    );

    if (completed.length === 0) return '—';

    const average =
      completed.reduce(
        (total, run) => total + (run.metrics[metric] ?? 0),
        0
      ) / completed.length;

    return `${(average * 100).toFixed(1)}%`;
  };

  const metricLabels: {
    key: keyof EvaluationRun['metrics'];
    label: string;
  }[] = [
    { key: 'precisionAtK', label: 'Precision@K' },
    { key: 'recallAtK', label: 'Recall@K' },
    { key: 'mrr', label: 'MRR' },
    { key: 'ndcg', label: 'NDCG' },
    { key: 'faithfulness', label: 'Faithfulness' },
    { key: 'answerRelevance', label: 'Answer Relevance' },
  ];

  const handleCreateRun = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!experimentId || !datasetId) {
      setError('Please select an experiment and a dataset.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await createEvaluationRun({
        experimentId,
        datasetId,
      });

      setShowCreateModal(false);
      setExperimentId('');
      setDatasetId('');

      await loadData();
    } catch (err) {
      console.error('Failed to create evaluation run:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create evaluation run.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Evaluation Runs</h1>
          <p>
            Monitor evaluation history and inspect RAG performance metrics.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setError('');
            setShowCreateModal(true);
          }}
          disabled={experiments.length === 0 || datasets.length === 0}
        >
          <Plus size={17} />
          New Evaluation Run
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Runs</span>
          <h2>{runs.length}</h2>
          <span className="stat-description">Saved evaluation records</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <h2>{completedRuns}</h2>
          <span className="stat-description">Successfully completed</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Running</span>
          <h2>{runningRuns}</h2>
          <span className="stat-description">Created or in progress</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Failed</span>
          <h2>{failedRuns}</h2>
          <span className="stat-description">Unsuccessful runs</span>
        </div>
      </div>

      <div className="section-card">
        <div className="section-heading">
          <div>
            <h2>Average Performance</h2>
            <p>Average scores across completed evaluation runs.</p>
          </div>
        </div>

        <div className="metric-grid">
          {metricLabels.map((metric) => (
            <div className="metric-item" key={metric.key}>
              <span>{metric.label}</span>
              <strong>{averageMetric(metric.key)}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="section-card">
        <div className="section-heading">
          <div>
            <h2>Run History</h2>
            <p>Browse and inspect individual evaluation runs.</p>
          </div>
        </div>

        <div className="toolbar">
          <input
            type="text"
            placeholder="Search runs, experiments or datasets..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="running">Running</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Run ID</th>
                <th>Experiment</th>
                <th>Dataset</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    Loading evaluation runs...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredRuns.map((run) => (
                    <tr key={run.id}>
                      <td className="table-id">{run.id}</td>
                      <td>{run.experimentName}</td>
                      <td>{run.datasetName}</td>
                      <td>
                        <StatusBadge status={run.status} />
                      </td>
                      <td>
                        {run.status === 'running'
                          ? '—'
                          : `${run.duration.toFixed(1)}s`}
                      </td>
                      <td>
                        {new Date(run.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <button
                          className="text-button"
                          onClick={() => setSelectedRun(run)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredRuns.length === 0 && (
                    <tr>
                      <td colSpan={7} className="empty-state">
                        No evaluation runs found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content run-detail-modal">
            <div className="modal-header">
              <div>
                <h2>Create Evaluation Run</h2>
                <p>Select an experiment and evaluation dataset.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowCreateModal(false)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateRun}>
              <div className="run-information">
                <div>
                  <label htmlFor="run-experiment">Experiment</label>
                  <select
                    id="run-experiment"
                    value={experimentId}
                    onChange={(event) =>
                      setExperimentId(event.target.value)
                    }
                    required
                  >
                    <option value="">Select an experiment</option>
                    {experiments.map((experiment) => (
                      <option key={experiment.id} value={experiment.id}>
                        {experiment.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="run-dataset">Dataset</label>
                  <select
                    id="run-dataset"
                    value={datasetId}
                    onChange={(event) =>
                      setDatasetId(event.target.value)
                    }
                    required
                  >
                    <option value="">Select a dataset</option>
                    {datasets.map((dataset) => (
                      <option key={dataset.id} value={dataset.id}>
                        {dataset.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="run-summary">
                This currently creates a saved run record. Actual RAG
                evaluation will be connected in a later integration step.
              </p>

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? 'Creating...' : 'Create Run'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedRun && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedRun(null)}
        >
          <div
            className="modal-content run-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Evaluation Details</h2>
                <p>{selectedRun.id}</p>
              </div>

              <button
                className="close-button"
                onClick={() => setSelectedRun(null)}
              >
                ×
              </button>
            </div>

            <div className="run-information">
              <div>
                <span>Experiment</span>
                <strong>{selectedRun.experimentName}</strong>
              </div>

              <div>
                <span>Dataset</span>
                <strong>{selectedRun.datasetName}</strong>
              </div>

              <div>
                <span>Status</span>
                <StatusBadge status={selectedRun.status} />
              </div>

              <div>
                <span>Duration</span>
                <strong>
                  {selectedRun.status === 'running'
                    ? 'Not available'
                    : `${selectedRun.duration.toFixed(1)} seconds`}
                </strong>
              </div>

              <div>
                <span>Created</span>
                <strong>
                  {new Date(selectedRun.createdAt).toLocaleString()}
                </strong>
              </div>
            </div>

            <div className="modal-section">
              <h3>Evaluation Metrics</h3>

              <div className="detail-metric-grid">
                {metricLabels.map((metric) => (
                  <div className="detail-metric" key={metric.key}>
                    <span>{metric.label}</span>
                    <strong>
                      {selectedRun.status === 'completed'
                        ? `${(
                            (selectedRun.metrics[metric.key] ?? 0) * 100
                          ).toFixed(1)}%`
                        : '—'}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="modal-section">
              <h3>Run Summary</h3>
              <p className="run-summary">{selectedRun.summary}</p>
            </div>

            <div className="modal-footer">
              <button
                className="secondary-button"
                onClick={() => setSelectedRun(null)}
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

export default EvaluationRuns;