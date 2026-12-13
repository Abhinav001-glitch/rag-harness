
export interface MetricCardData {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  description: string;
}

export interface EvaluationMetric {
  run: string;
  faithfulness: number;
  relevance: number;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  status: 'passed' | 'regression' | 'running' | 'failed';
  timestamp: string;
}

export interface Experiment {
  id: string;
  name: string;
  description: string;
  model: string;
  chunkSize: number;
  chunkOverlap: number;
  topK: number;
  similarityThreshold: number;
  status: 'active' | 'archived';
  createdAt: string;
  runs: number;
}

export interface BackendExperiment {
  id: string;
  name: string;
  description: string;
  configuration: Record<string, unknown>;
  createdAt: string;
}

export interface DatasetSample {
  id: string;
  question: string;
  expectedAnswer: string;
  context: string;
}

export interface EvaluationDataset {
  id: string;
  name: string;
  description: string;
  samples: DatasetSample[];
  status: 'ready' | 'draft';
  createdAt: string;
}

export interface EvaluationRun {
  id: string;
  experimentId: string;
  experimentName: string;
  datasetId: string;
  datasetName: string;
  status: 'completed' | 'running' | 'failed';
  createdAt: string;
  duration: number;
  metrics: {
    precisionAtK: number;
    recallAtK: number;
    mrr: number;
    ndcg: number;
    faithfulness: number;
    answerRelevance: number;
    answerCorrectness?: number;
  };
  summary: string;
}

export interface RegressionMetricComparison {
  baseline?: number;
  current?: number;
  change?: number;
  status?: string;
  reason?: string;
}

export interface RegressionReport {
  id: string;
  evaluationRunId: string;
  baselineEvaluationRunId?: string;
  experimentName: string;
  status: 'passed' | 'regression' | 'incomplete';
  regressions: string[];
  improvements: string[];
  comparisons: Record<string, RegressionMetricComparison>;
  createdAt: string;
}