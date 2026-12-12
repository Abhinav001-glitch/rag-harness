import api from './api';
import type {
  RegressionReport,
  RegressionMetricComparison,
} from '../types';

interface BackendRegressionReport {
  id: string;
  evaluationRunId: string;
  status: string;
  regressions: string[] | null;
  improvements: string[] | null;
  comparisons: Record<string, unknown> | null;
  createdAt: string;
}

export interface CreateRegressionReportRequest {
  evaluationRunId: string;
  status: 'passed' | 'regression' | 'incomplete';
  regressions?: string[];
  improvements?: string[];
  comparisons?: Record<string, RegressionMetricComparison>;
}

const mapComparisons = (
  comparisons: Record<string, unknown> | null
): Record<string, RegressionMetricComparison> => {
  const result: Record<string, RegressionMetricComparison> = {};

  if (!comparisons) return result;

  for (const [key, value] of Object.entries(comparisons)) {
    if (!value || typeof value !== 'object') continue;

    const item = value as Record<string, unknown>;
    const baseline = Number(item.baseline);
    const current = Number(item.current);
    const change =
      item.change === undefined
        ? current - baseline
        : Number(item.change);

    if (
      Number.isFinite(baseline) &&
      Number.isFinite(current) &&
      Number.isFinite(change)
    ) {
      result[key] = { baseline, current, change };
    }
  }

  return result;
};

const mapReport = (
  item: BackendRegressionReport,
  experimentName: string
): RegressionReport => ({
  id: item.id,
  evaluationRunId: item.evaluationRunId,
  experimentName,
  status:
    item.status?.toLowerCase() === 'regression'
      ? 'regression'
      : item.status?.toLowerCase() === 'incomplete'
        ? 'incomplete'
        : 'passed',
  regressions: item.regressions ?? [],
  improvements: item.improvements ?? [],
  comparisons: mapComparisons(item.comparisons),
  createdAt: item.createdAt,
});

export const getRegressionReports = async (
  experimentNamesByRunId: Record<string, string>
): Promise<RegressionReport[]> => {
  const response = await api.get<BackendRegressionReport[]>(
    '/regression-reports'
  );

  return response.data.map((item) =>
    mapReport(
      item,
      experimentNamesByRunId[item.evaluationRunId] ??
        'Unknown experiment'
    )
  );
};

export const getRegressionReportById = async (
  id: string,
  experimentName: string
): Promise<RegressionReport> => {
  const response = await api.get<BackendRegressionReport>(
    `/regression-reports/${id}`
  );

  return mapReport(response.data, experimentName);
};

export const createRegressionReport = async (
  request: CreateRegressionReportRequest
): Promise<BackendRegressionReport> => {
  const response = await api.post<BackendRegressionReport>(
    '/regression-reports',
    request
  );

  return response.data;
};