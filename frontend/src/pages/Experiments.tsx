
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  FlaskConical,
  MoreHorizontal,
  ChevronRight,
  X,
  Archive,
} from 'lucide-react';

import type { Experiment } from '../types';
import {
  getExperiments,
  createExperiment,
} from '../services/experimentService';

import StatusBadge from '../components/common/StatusBadge';

const initialForm = {
  name: '',
  description: '',
  model: 'all-MiniLM-L6-v2',
  chunkSize: 500,
  chunkOverlap: 50,
  topK: 5,
  similarityThreshold: 0.7,
};

export default function Experiments() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Experiment | null>(null);

  const [form, setForm] = useState(initialForm);

  // Load experiments from Spring Boot / PostgreSQL
  useEffect(() => {
    const loadExperiments = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getExperiments();
        setExperiments(data);
      } catch (err) {
        console.error('Failed to load experiments:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load experiments. Check your backend connection.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadExperiments();
  }, []);

  const filteredExperiments = useMemo(() => {
    return experiments.filter((experiment) => {
      const matchesSearch =
        experiment.name.toLowerCase().includes(search.toLowerCase()) ||
        experiment.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === 'all' || experiment.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [experiments, search, filter]);

  // Create an experiment in PostgreSQL through Spring Boot
  const handleCreate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.trim()) return;

    try {
      setSaving(true);
      setError('');

      const newExperiment = await createExperiment({
        name: form.name.trim(),
        description: form.description.trim(),
        configuration: {
          model: form.model,
          chunkSize: form.chunkSize,
          chunkOverlap: form.chunkOverlap,
          topK: form.topK,
          similarityThreshold: form.similarityThreshold,
        },
      });

      setExperiments((previous) => [
        newExperiment,
        ...previous,
      ]);

      setShowForm(false);
      setForm(initialForm);
    } catch (err) {
      console.error('Failed to create experiment:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create experiment. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Archive/activate is currently frontend-only.
  // Backend update support will be added separately.
  const handleArchive = (id: string) => {
    setExperiments((previous) =>
      previous.map((experiment) =>
        experiment.id === id
          ? {
              ...experiment,
              status:
                experiment.status === 'active'
                  ? 'archived'
                  : 'active',
            }
          : experiment
      )
    );

    setSelected(null);
  };

  return (
    <div>
      <div className="page-heading experiments-heading">
        <div>
          <h1>Experiments</h1>
          <p>
            Create and manage your RAG evaluation experiments.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setError('');
            setShowForm(true);
          }}
        >
          <Plus size={17} />
          New Experiment
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      <div className="experiment-stats">
        <div className="surface experiment-stat">
          <span>Total experiments</span>
          <h2>{experiments.length}</h2>
        </div>

        <div className="surface experiment-stat">
          <span>Active experiments</span>
          <h2>
            {experiments.filter((e) => e.status === 'active').length}
          </h2>
        </div>

        <div className="surface experiment-stat">
          <span>Archived experiments</span>
          <h2>
            {experiments.filter((e) => e.status === 'archived').length}
          </h2>
        </div>
      </div>

      <div className="surface experiments-container">
        <div className="experiments-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search experiments..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="filter-select"
          >
            <option value="all">All experiments</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="experiment-list">
          {loading ? (
            <div className="empty-state">
              <p>Loading experiments...</p>
            </div>
          ) : (
            <>
              {filteredExperiments.map((experiment) => (
                <div
                  className="experiment-row"
                  key={experiment.id}
                >
                  <div className="experiment-main">
                    <div className="experiment-icon">
                      <FlaskConical size={20} />
                    </div>

                    <div className="experiment-info">
                      <h3>{experiment.name}</h3>
                      <p>{experiment.description}</p>

                      <div className="experiment-meta">
                        <span>{experiment.id}</span>
                        <span>{experiment.model}</span>
                        <span>{experiment.runs} runs</span>
                      </div>
                    </div>
                  </div>

                  <div className="experiment-actions">
                    <StatusBadge status={experiment.status} />

                    <button
                      className="icon-button"
                      title="View experiment"
                      onClick={() => setSelected(experiment)}
                    >
                      <ChevronRight size={18} />
                    </button>

                    <button
                      className="icon-button"
                      title="More options"
                      onClick={() => setSelected(experiment)}
                    >
                      <MoreHorizontal size={18} />
                    </button>
                  </div>
                </div>
              ))}

              {filteredExperiments.length === 0 && (
                <div className="empty-state">
                  <FlaskConical size={30} />
                  <h3>No experiments found</h3>
                  <p>
                    Try changing your search or filter.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="experiment-modal">
            <div className="modal-header">
              <div>
                <h2>Create Experiment</h2>
                <p>
                  Configure a new RAG evaluation experiment.
                </p>
              </div>

              <button
                className="icon-button"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <label>Experiment name</label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Technical Documentation RAG"
              />

              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
                placeholder="Describe your experiment..."
              />

              <label>Embedding model</label>
              <select
                value={form.model}
                onChange={(e) =>
                  setForm({ ...form, model: e.target.value })
                }
              >
                <option value="all-MiniLM-L6-v2">
                  all-MiniLM-L6-v2
                </option>
              </select>

              <div className="form-grid">
                <div>
                  <label>Chunk size</label>
                  <input
                    type="number"
                    min="100"
                    value={form.chunkSize}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        chunkSize: Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div>
                  <label>Chunk overlap</label>
                  <input
                    type="number"
                    min="0"
                    value={form.chunkOverlap}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        chunkOverlap: Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div>
                  <label>Top K</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={form.topK}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        topK: Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div>
                  <label>Similarity threshold</label>
                  <input
                    type="number"
                    min="0"
                    max="1"
                    step="0.05"
                    value={form.similarityThreshold}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        similarityThreshold: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? 'Creating...' : 'Create Experiment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-overlay">
          <div className="experiment-modal">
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

            <div className="detail-grid">
              <div>
                <span>Embedding model</span>
                <strong>{selected.model}</strong>
              </div>

              <div>
                <span>Chunk size</span>
                <strong>{selected.chunkSize}</strong>
              </div>

              <div>
                <span>Chunk overlap</span>
                <strong>{selected.chunkOverlap}</strong>
              </div>

              <div>
                <span>Top K</span>
                <strong>{selected.topK}</strong>
              </div>

              <div>
                <span>Similarity threshold</span>
                <strong>{selected.similarityThreshold}</strong>
              </div>

              <div>
                <span>Evaluation runs</span>
                <strong>{selected.runs}</strong>
              </div>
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
                onClick={() => handleArchive(selected.id)}
              >
                <Archive size={16} />
                {selected.status === 'active' ? 'Archive' : 'Activate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
