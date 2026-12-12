
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Database,
  Plus,
  Search,
  X,
  Trash2,
  Eye,
  Upload,
  FileJson,
  FileText,
} from 'lucide-react';

import type { FormEvent, ChangeEvent } from 'react';

import type {
  EvaluationDataset,
  DatasetSample,
} from '../types';

import {
  getDatasets,
  createDataset,
  deleteDataset,
} from '../services/datasetService';

import StatusBadge from '../components/common/StatusBadge';

const initialForm = {
  name: '',
  description: '',
};

const initialSample = {
  question: '',
  expectedAnswer: '',
  context: '',
};

export default function Datasets() {
  const [datasets, setDatasets] = useState<EvaluationDataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] =
    useState<EvaluationDataset | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState(initialForm);
  const [sample, setSample] = useState(initialSample);
  const [formSamples, setFormSamples] = useState<DatasetSample[]>([]);
  const [importError, setImportError] = useState('');

  // Load datasets from PostgreSQL through Spring Boot
  useEffect(() => {
    const loadDatasets = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getDatasets();
        setDatasets(data);
      } catch (err) {
        console.error('Failed to load datasets:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load datasets.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadDatasets();
  }, []);

  const filteredDatasets = useMemo(() => {
    return datasets.filter((dataset) => {
      const matchesSearch =
        dataset.name.toLowerCase().includes(search.toLowerCase()) ||
        dataset.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === 'all' || dataset.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [datasets, search, filter]);

  const handleAddSample = () => {
    if (
      !sample.question.trim() ||
      !sample.expectedAnswer.trim() ||
      !sample.context.trim()
    ) {
      return;
    }

    const newSample: DatasetSample = {
      id: `S-${Date.now()}`,
      question: sample.question.trim(),
      expectedAnswer: sample.expectedAnswer.trim(),
      context: sample.context.trim(),
    };

    setFormSamples((previous) => [...previous, newSample]);
    setSample(initialSample);
  };

  const handleImportJSON = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setImportError('');

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);

      if (!Array.isArray(parsed)) {
        throw new Error('JSON must contain an array of samples.');
      }

      const imported: DatasetSample[] = parsed.map(
        (item: unknown, index: number) => {
          if (
            typeof item !== 'object' ||
            item === null ||
            Array.isArray(item)
          ) {
            throw new Error(`Invalid sample at position ${index + 1}.`);
          }

          const record = item as Record<string, unknown>;

          const question = record.question;
          const expectedAnswer =
            record.expectedAnswer ?? record.expected_answer;
          const context = record.context;

          if (
            typeof question !== 'string' ||
            typeof expectedAnswer !== 'string' ||
            typeof context !== 'string' ||
            !question.trim() ||
            !expectedAnswer.trim() ||
            !context.trim()
          ) {
            throw new Error(
              `Sample ${index + 1} must contain non-empty question, expectedAnswer and context fields.`
            );
          }

          return {
            id: `S-${Date.now()}-${index}`,
            question: question.trim(),
            expectedAnswer: expectedAnswer.trim(),
            context: context.trim(),
          };
        }
      );

      setFormSamples((previous) => [...previous, ...imported]);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Could not import JSON.'
      );
    } finally {
      event.target.value = '';
    }
  };

  // Save dataset and samples to PostgreSQL
  const handleCreate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.trim() || formSamples.length === 0) return;

    try {
      setSaving(true);
      setError('');

      const newDataset = await createDataset({
        name: form.name.trim(),
        description: form.description.trim(),
        samples: formSamples.map((item) => ({
          question: item.question,
          expectedAnswer: item.expectedAnswer,
          context: item.context,
        })),
      });

      setDatasets((previous) => [newDataset, ...previous]);

      setForm(initialForm);
      setSample(initialSample);
      setFormSamples([]);
      setImportError('');
      setShowForm(false);
    } catch (err) {
      console.error('Failed to create dataset:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create dataset. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete dataset from PostgreSQL
  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this dataset permanently?')) return;

    try {
      setDeleting(true);
      setError('');

      await deleteDataset(id);

      setDatasets((previous) =>
        previous.filter((dataset) => dataset.id !== id)
      );

      setSelected(null);
    } catch (err) {
      console.error('Failed to delete dataset:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to delete dataset.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const closeCreateModal = () => {
    if (saving) return;

    setShowForm(false);
    setForm(initialForm);
    setSample(initialSample);
    setFormSamples([]);
    setImportError('');
  };

  return (
    <div>
      <div className="page-heading experiments-heading">
        <div>
          <h1>Datasets</h1>
          <p>Manage evaluation datasets and ground-truth samples.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setError('');
            setShowForm(true);
          }}
        >
          <Plus size={17} />
          New Dataset
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      <div className="experiment-stats">
        <div className="surface experiment-stat">
          <span>Total datasets</span>
          <h2>{datasets.length}</h2>
        </div>

        <div className="surface experiment-stat">
          <span>Total samples</span>
          <h2>
            {datasets.reduce(
              (total, dataset) => total + dataset.samples.length,
              0
            )}
          </h2>
        </div>

        <div className="surface experiment-stat">
          <span>Ready datasets</span>
          <h2>
            {datasets.filter((dataset) => dataset.status === 'ready').length}
          </h2>
        </div>
      </div>

      <div className="surface experiments-container">
        <div className="experiments-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search datasets..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All datasets</option>
            <option value="ready">Ready</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="experiment-list">
          {loading ? (
            <div className="empty-state">
              <p>Loading datasets...</p>
            </div>
          ) : (
            <>
              {filteredDatasets.map((dataset) => (
                <div className="experiment-row" key={dataset.id}>
                  <div className="experiment-main">
                    <div className="experiment-icon">
                      <Database size={20} />
                    </div>

                    <div className="experiment-info">
                      <h3>{dataset.name}</h3>
                      <p>{dataset.description}</p>

                      <div className="experiment-meta">
                        <span>{dataset.id}</span>
                        <span>{dataset.samples.length} samples</span>
                        <span>{dataset.createdAt}</span>
                      </div>
                    </div>
                  </div>

                  <div className="experiment-actions">
                    <StatusBadge status={dataset.status} />

                    <button
                      className="icon-button"
                      title="View dataset"
                      onClick={() => setSelected(dataset)}
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      className="icon-button"
                      title="Delete dataset"
                      onClick={() => handleDelete(dataset.id)}
                      disabled={deleting}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}

              {filteredDatasets.length === 0 && (
                <div className="empty-state">
                  <Database size={30} />
                  <h3>No datasets found</h3>
                  <p>Try another search or create a dataset.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="experiment-modal dataset-modal">
            <div className="modal-header">
              <div>
                <h2>Create Dataset</h2>
                <p>Add evaluation samples or import a JSON file.</p>
              </div>

              <button
                className="icon-button"
                onClick={closeCreateModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <label>Dataset name</label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Customer Support QA"
              />

              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe the dataset..."
              />

              <div className="sample-section">
                <div className="sample-section-heading">
                  <h3>Add evaluation sample</h3>
                  <span>{formSamples.length} added</span>
                </div>

                <label>Question</label>
                <textarea
                  value={sample.question}
                  onChange={(e) =>
                    setSample({ ...sample, question: e.target.value })
                  }
                  placeholder="Enter the evaluation question..."
                />

                <label>Expected answer</label>
                <textarea
                  value={sample.expectedAnswer}
                  onChange={(e) =>
                    setSample({
                      ...sample,
                      expectedAnswer: e.target.value,
                    })
                  }
                  placeholder="Enter the ground-truth answer..."
                />

                <label>Reference context</label>
                <textarea
                  value={sample.context}
                  onChange={(e) =>
                    setSample({ ...sample, context: e.target.value })
                  }
                  placeholder="Enter the supporting reference context..."
                />

                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleAddSample}
                >
                  <Plus size={15} />
                  Add Sample
                </button>
              </div>

              <div className="import-section">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  hidden
                  onChange={handleImportJSON}
                />

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} />
                  Import JSON
                </button>

                <span>
                  <FileJson size={14} />
                  question, expectedAnswer, context
                </span>
              </div>

              {importError && (
                <p className="import-error">{importError}</p>
              )}

              <p className="sample-count">
                {formSamples.length} samples ready to save.
              </p>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeCreateModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={
                    saving ||
                    !form.name.trim() ||
                    formSamples.length === 0
                  }
                >
                  {saving ? 'Creating...' : 'Create Dataset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-overlay">
          <div className="experiment-modal dataset-modal">
            <div className="modal-header">
              <div>
                <h2>{selected.name}</h2>
                <p>{selected.id}</p>
              </div>

              <button
                className="icon-button"
                onClick={() => setSelected(null)}
              >
                <X size={20} />
              </button>
            </div>

            <p className="detail-description">
              {selected.description}
            </p>

            <div className="dataset-detail-meta">
              <span>{selected.samples.length} samples</span>
              <StatusBadge status={selected.status} />
              <span>Created {selected.createdAt}</span>
            </div>

            <div className="sample-records">
              {selected.samples.map((item, index) => (
                <div className="sample-record" key={item.id}>
                  <div className="sample-record-heading">
                    <FileText size={15} />
                    <strong>Sample {index + 1}</strong>
                  </div>

                  <p><b>Question:</b> {item.question}</p>
                  <p><b>Expected answer:</b> {item.expectedAnswer}</p>
                  <p><b>Context:</b> {item.context}</p>
                </div>
              ))}

              {selected.samples.length === 0 && (
                <p className="muted">No samples available.</p>
              )}
            </div>

            <div className="modal-actions">
              <button
                className="secondary-button"
                onClick={() => setSelected(null)}
              >
                Close
              </button>

              <button
                className="primary-button"
                onClick={() => handleDelete(selected.id)}
                disabled={deleting}
              >
                <Trash2 size={15} />
                {deleting ? 'Deleting...' : 'Delete Dataset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}