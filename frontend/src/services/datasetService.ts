
import api from './api';
import type { EvaluationDataset, DatasetSample } from '../types';

interface BackendDataset {
  id: string;
  name: string;
  description: string;
  samples: Array<Record<string, unknown>>;
  createdAt: string;
}

export interface CreateDatasetRequest {
  name: string;
  description?: string;
  samples: Array<{
    question: string;
    expectedAnswer: string;
    context: string;
  }>;
}

const mapDataset = (item: BackendDataset): EvaluationDataset => {
  const samples: DatasetSample[] = (item.samples ?? []).map(
    (sample, index) => ({
      id: String(sample.id ?? `S-${item.id}-${index + 1}`),
      question: String(sample.question ?? ''),
      expectedAnswer: String(
        sample.expectedAnswer ?? sample.expected_answer ?? ''
      ),
      context: String(sample.context ?? ''),
    })
  );

  return {
    id: item.id,
    name: item.name,
    description: item.description ?? '',
    samples,
    status: 'ready',
    createdAt: item.createdAt
      ? item.createdAt.slice(0, 10)
      : new Date().toISOString().slice(0, 10),
  };
};

export const getDatasets = async (): Promise<EvaluationDataset[]> => {
  const response = await api.get<BackendDataset[]>('/datasets');
  return response.data.map(mapDataset);
};

export const getDatasetById = async (
  id: string
): Promise<EvaluationDataset> => {
  const response = await api.get<BackendDataset>(`/datasets/${id}`);
  return mapDataset(response.data);
};

export const createDataset = async (
  dataset: CreateDatasetRequest
): Promise<EvaluationDataset> => {
  const response = await api.post<BackendDataset>(
    '/datasets',
    dataset
  );

  return mapDataset(response.data);
};

export const deleteDataset = async (id: string): Promise<void> => {
  await api.delete(`/datasets/${id}`);
};
