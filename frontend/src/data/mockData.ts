
import type {
  MetricCardData,
  EvaluationMetric,
  Activity,
} from '../types';

export const metricCards: MetricCardData[] = [
  {
    title: 'Total Experiments',
    value: '12',
    change: '+3',
    trend: 'up',
    description: 'Compared to last month',
  },
  {
    title: 'Evaluation Runs',
    value: '48',
    change: '+12',
    trend: 'up',
    description: 'Compared to last month',
  },
  {
    title: 'Faithfulness Score',
    value: '94.2%',
    change: '+2.4%',
    trend: 'up',
    description: 'Compared to previous runs',
  },
  {
    title: 'Detected Regressions',
    value: '2',
    change: '-1',
    trend: 'up',
    description: 'Compared to previous period',
  },
];

export const evaluationMetrics: EvaluationMetric[] = [
  { run: 'Run 01', faithfulness: 83, relevance: 78 },
  { run: 'Run 02', faithfulness: 86, relevance: 82 },
  { run: 'Run 03', faithfulness: 84, relevance: 85 },
  { run: 'Run 04', faithfulness: 91, relevance: 87 },
  { run: 'Run 05', faithfulness: 89, relevance: 90 },
  { run: 'Run 06', faithfulness: 94, relevance: 92 },
];

export const recentActivities: Activity[] = [
  {
    id: '1',
    title: 'Customer Support RAG',
    description: 'Evaluation completed successfully',
    status: 'passed',
    timestamp: '10 minutes ago',
  },
  {
    id: '2',
    title: 'Knowledge Base Experiment',
    description: 'Faithfulness regression detected',
    status: 'regression',
    timestamp: '35 minutes ago',
  },
  {
    id: '3',
    title: 'Product Documentation Dataset',
    description: 'Dataset processing completed',
    status: 'passed',
    timestamp: '1 hour ago',
  },
  {
    id: '4',
    title: 'Financial Reports Experiment',
    description: 'Evaluation is in progress',
    status: 'running',
    timestamp: '2 hours ago',
  },
];


import type { Experiment } from '../types';

export const initialExperiments: Experiment[] = [
  {
    id: 'EXP-001',
    name: 'Customer Support RAG',
    description: 'Evaluation pipeline for customer support knowledge base.',
    model: 'all-MiniLM-L6-v2',
    chunkSize: 500,
    chunkOverlap: 50,
    topK: 5,
    similarityThreshold: 0.7,
    status: 'active',
    createdAt: '2026-12-01',
    runs: 12,
  },
  {
    id: 'EXP-002',
    name: 'Knowledge Base RAG',
    description: 'Testing retrieval performance on technical documentation.',
    model: 'all-MiniLM-L6-v2',
    chunkSize: 700,
    chunkOverlap: 100,
    topK: 5,
    similarityThreshold: 0.75,
    status: 'active',
    createdAt: '2026-12-02',
    runs: 8,
  },
  {
    id: 'EXP-003',
    name: 'Financial Documents',
    description: 'Retrieval evaluation for financial document collections.',
    model: 'all-MiniLM-L6-v2',
    chunkSize: 800,
    chunkOverlap: 100,
    topK: 8,
    similarityThreshold: 0.8,
    status: 'archived',
    createdAt: '2026-11-28',
    runs: 6,
  },
  {
    id: 'EXP-004',
    name: 'Product Documentation',
    description: 'Testing retrieval quality on product manuals.',
    model: 'all-MiniLM-L6-v2',
    chunkSize: 600,
    chunkOverlap: 80,
    topK: 5,
    similarityThreshold: 0.7,
    status: 'active',
    createdAt: '2026-12-04',
    runs: 9,
  },
];

import type { EvaluationDataset } from '../types';
export const initialDatasets: EvaluationDataset[] = [
  {
    id: 'DATA-001',
    name: 'Customer Support QA',
    description: 'Questions and expected answers for customer support knowledge retrieval.',
    status: 'ready',
    createdAt: '2026-12-01',
    samples: [
      {
        id: 'S-001',
        question: 'How can a customer reset their password?',
        expectedAnswer: 'A customer can reset their password using the forgot password option.',
        context: 'Users can reset their passwords from the login page.',
      },
      {
        id: 'S-002',
        question: 'How can a customer contact support?',
        expectedAnswer: 'Customers can contact support through the support portal.',
        context: 'The support portal provides access to customer service.',
      },
    ],
  },
  {
    id: 'DATA-002',
    name: 'Technical Documentation',
    description: 'Technical questions for testing retrieval from software documentation.',
    status: 'ready',
    createdAt: '2026-12-02',
    samples: [
      {
        id: 'S-003',
        question: 'What is an API?',
        expectedAnswer: 'An API is an interface that allows software systems to communicate.',
        context: 'APIs enable communication between different software applications.',
      },
      {
        id: 'S-004',
        question: 'What is REST?',
        expectedAnswer: 'REST is an architectural style for networked applications.',
        context: 'REST uses standard HTTP methods for communication.',
      },
    ],
  },
  {
    id: 'DATA-003',
    name: 'Financial Reports QA',
    description: 'Evaluation samples for retrieving information from financial reports.',
    status: 'draft',
    createdAt: '2026-12-03',
    samples: [
      {
        id: 'S-005',
        question: 'What is revenue?',
        expectedAnswer: 'Revenue is the income generated from business operations.',
        context: 'Revenue represents income generated through business activities.',
      },
    ],
  },
];


import type { EvaluationRun } from '../types';
export const initialEvaluationRuns: EvaluationRun[] = [
  {
    id: 'RUN-001',
    experimentId: 'EXP-001',
    experimentName: 'Baseline RAG',
    datasetId: 'DATA-001',
    datasetName: 'General Knowledge QA',
    status: 'completed',
    createdAt: '2026-12-10T10:30:00Z',
    duration: 42.8,
    metrics: {
      precisionAtK: 0.82,
      recallAtK: 0.91,
      mrr: 0.86,
      ndcg: 0.88,
      faithfulness: 0.94,
      answerRelevance: 0.91,
    },
    summary: 'Baseline evaluation completed successfully.',
  },
  {
    id: 'RUN-002',
    experimentId: 'EXP-002',
    experimentName: 'Optimized Chunking',
    datasetId: 'DATA-001',
    datasetName: 'General Knowledge QA',
    status: 'completed',
    createdAt: '2026-12-10T12:15:00Z',
    duration: 38.4,
    metrics: {
      precisionAtK: 0.89,
      recallAtK: 0.93,
      mrr: 0.91,
      ndcg: 0.92,
      faithfulness: 0.96,
      answerRelevance: 0.95,
    },
    summary: 'Improved retrieval and answer quality compared with baseline.',
  },
  {
    id: 'RUN-003',
    experimentId: 'EXP-003',
    experimentName: 'Semantic Retrieval Test',
    datasetId: 'DATA-002',
    datasetName: 'Technical Documentation QA',
    status: 'failed',
    createdAt: '2026-12-09T15:45:00Z',
    duration: 12.1,
    metrics: {
      precisionAtK: 0.61,
      recallAtK: 0.72,
      mrr: 0.65,
      ndcg: 0.69,
      faithfulness: 0.74,
      answerRelevance: 0.78,
    },
    summary: 'Evaluation failed during the test run. Metrics are illustrative.',
  },
  {
    id: 'RUN-004',
    experimentId: 'EXP-001',
    experimentName: 'Baseline RAG',
    datasetId: 'DATA-003',
    datasetName: 'Customer Support QA',
    status: 'running',
    createdAt: '2026-12-11T08:00:00Z',
    duration: 0,
    metrics: {
      precisionAtK: 0,
      recallAtK: 0,
      mrr: 0,
      ndcg: 0,
      faithfulness: 0,
      answerRelevance: 0,
    },
    summary: 'Evaluation is currently in progress.',
  },
];

import type { RegressionReport } from '../types';

export const initialRegressionReports: RegressionReport[] = [
  {
    id: 'REP-001',
    evaluationRunId: 'RUN-002',
    experimentName: 'Optimized Chunking',
    status: 'passed',
    regressions: [],
    improvements: [
      'Precision@K improved by 7 percentage points.',
      'Faithfulness improved by 2 percentage points.',
    ],
    comparisons: {
      precisionAtK: {
        baseline: 0.82,
        current: 0.89,
        change: 0.07,
      },
      recallAtK: {
        baseline: 0.91,
        current: 0.93,
        change: 0.02,
      },
      faithfulness: {
        baseline: 0.94,
        current: 0.96,
        change: 0.02,
      },
      answerRelevance: {
        baseline: 0.91,
        current: 0.95,
        change: 0.04,
      },
    },
    createdAt: '2026-12-10T12:20:00Z',
  },
  {
    id: 'REP-002',
    evaluationRunId: 'RUN-003',
    experimentName: 'Semantic Retrieval Test',
    status: 'regression',
    regressions: [
      'Precision@K decreased by 21 percentage points.',
      'Faithfulness decreased by 20 percentage points.',
    ],
    improvements: [
      'Answer relevance decreased less than the regression threshold.',
    ],
    comparisons: {
      precisionAtK: {
        baseline: 0.82,
        current: 0.61,
        change: -0.21,
      },
      recallAtK: {
        baseline: 0.91,
        current: 0.72,
        change: -0.19,
      },
      faithfulness: {
        baseline: 0.94,
        current: 0.74,
        change: -0.20,
      },
      answerRelevance: {
        baseline: 0.91,
        current: 0.78,
        change: -0.13,
      },
    },
    createdAt: '2026-12-09T16:00:00Z',
  },
  {
    id: 'REP-003',
    evaluationRunId: 'RUN-004',
    experimentName: 'Baseline RAG',
    status: 'incomplete',
    regressions: [],
    improvements: [],
    comparisons: {},
    createdAt: '2026-12-11T08:05:00Z',
  },
];
