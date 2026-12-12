
import api from './api';
import type {
  Experiment,
  BackendExperiment,
} from '../types';

export interface CreateExperimentRequest {
  name: string;
  description?: string;
  configuration?: Record<string, unknown>;
}


const mapExperiment = (
  item: BackendExperiment
): Experiment => {
  const config = item.configuration ?? {};

  return {
    id: item.id,
    name: item.name,
    description: item.description ?? '',
    model: String(config.model ?? ''),
    chunkSize: Number(config.chunkSize ?? config.chunk_size ?? 500),
    chunkOverlap: Number(config.chunkOverlap ?? config.chunk_overlap ?? 50),
    topK: Number(config.topK ?? config.top_k ?? 5),
    similarityThreshold: Number(
      config.similarityThreshold ?? config.similarity_threshold ?? 0.75
    ),
    status: 'active',
    createdAt: item.createdAt,
    runs: 0,
  };
};


export const getExperiments = async (): Promise<Experiment[]> => {
  const response = await api.get<BackendExperiment[]>('/experiments');
  return response.data.map(mapExperiment);
};

export const getExperimentById = async (
  id: string
): Promise<Experiment> => {
  const response = await api.get<BackendExperiment>(
    `/experiments/${id}`
  );

  return mapExperiment(response.data);
};

export const createExperiment = async (
  experiment: CreateExperimentRequest
): Promise<Experiment> => {
  const response = await api.post<BackendExperiment>(
    '/experiments',
    experiment
  );

  return mapExperiment(response.data);
};
