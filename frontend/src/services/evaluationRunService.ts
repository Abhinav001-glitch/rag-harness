
import api from './api';
import type { EvaluationRun } from '../types';

interface BackendEvaluationRun {
  id: string;
  experimentId: string;
  datasetId: string;
  status: string;
  metrics: Record<string, number>;
  createdAt: string;
}

export interface CreateEvaluationRunRequest {
  experimentId: string;
  datasetId: string;
}

const mapRun = (
  item: BackendEvaluationRun,
  experimentName: string,
  datasetName: string
): EvaluationRun => {
  const metrics = item.metrics ?? {};

  return {
    id: item.id,
    experimentId: item.experimentId,
    experimentName,
    datasetId: item.datasetId,
    datasetName,
    status:
      item.status?.toUpperCase() === 'COMPLETED'
        ? 'completed'
        : item.status?.toUpperCase() === 'FAILED'
          ? 'failed'
          : 'running',
    createdAt: item.createdAt,
    duration: 0,
    metrics: {
      precisionAtK: Number(
        metrics['precision@5'] ?? metrics.precisionAtK ?? 0
      ),
      recallAtK: Number(
        metrics['recall@5'] ?? metrics.recallAtK ?? 0
      ),
      mrr: Number(metrics.mrr ?? 0),
      ndcg: Number(
        metrics['ndcg@5'] ?? metrics.ndcg ?? 0
      ),
      faithfulness: Number(metrics.faithfulness ?? 0),
      answerRelevance: Number(
        metrics.answer_relevance ?? metrics.answerRelevance ?? 0
      ),
      answerCorrectness: Number(
        metrics.answer_correctness ?? metrics.answerCorrectness ?? 0
      ),
    },
    summary:
      item.status?.toUpperCase() === 'CREATED'
        ? 'Run record created. Evaluation execution has not started yet.'
        : 'Evaluation run retrieved from the backend.',
  };
};

export const getEvaluationRuns = async (
  experimentNames: Record<string, string>,
  datasetNames: Record<string, string>
): Promise<EvaluationRun[]> => {
  const response = await api.get<BackendEvaluationRun[]>(
    '/evaluation-runs'
  );

  return response.data.map((item) =>
    mapRun(
      item,
      experimentNames[item.experimentId] ?? item.experimentId,
      datasetNames[item.datasetId] ?? item.datasetId
    )
  );
};

export const createEvaluationRun = async (
  request: CreateEvaluationRunRequest
): Promise<BackendEvaluationRun> => {
  const response = await api.post<BackendEvaluationRun>(
    '/evaluation-runs',
    request
  );

  return response.data;
};
