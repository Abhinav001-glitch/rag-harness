
import math


class RegressionDetector:
    """
    Compare candidate evaluation metrics against a baseline.

    direction:
        higher = higher values are better
        lower  = lower values are better

    tolerance:
        Maximum allowed deterioration before a regression is reported.
    """

    DEFAULT_RULES = {
        "precision@5": {"direction": "higher", "tolerance": 0.05},
        "recall@5": {"direction": "higher", "tolerance": 0.05},
        "mrr": {"direction": "higher", "tolerance": 0.05},
        "ndcg@5": {"direction": "higher", "tolerance": 0.05},
        "faithfulness": {"direction": "higher", "tolerance": 0.05},
        "answer_relevance": {"direction": "higher", "tolerance": 0.05},
        "answer_correctness": {"direction": "higher", "tolerance": 0.05},
        "latency": {"direction": "lower", "tolerance": 0.0},
        "error_rate": {"direction": "lower", "tolerance": 0.0},
    }

    def __init__(self, custom_rules=None):
        self.rules = {
            **self.DEFAULT_RULES,
            **(custom_rules or {})
        }

        for metric, rule in self.rules.items():
            if not isinstance(rule, dict):
                raise ValueError(f"Invalid rule for metric: {metric}")

            if rule.get("direction") not in ("higher", "lower"):
                raise ValueError(
                    f"Invalid direction in metric: {metric}"
                )

            tolerance = rule.get("tolerance", 0.0)

            if (
                not isinstance(tolerance, (int, float))
                or isinstance(tolerance, bool)
                or not math.isfinite(tolerance)
                or tolerance < 0
            ):
                raise ValueError(
                    f"Invalid tolerance for metric: {metric}"
                )

    def compare(self, baseline: dict, candidate: dict) -> dict:

        if not isinstance(baseline, dict) or not isinstance(candidate, dict):
            raise ValueError("Experiments must be dictionaries.")

        if not baseline or not candidate:
            raise ValueError("Experiment metrics cannot be empty.")

        all_metrics = sorted(set(baseline) | set(candidate))

        comparisons = {}
        regressions = []
        improvements = []
        incomplete_metrics = []

        for metric in all_metrics:

            if metric not in baseline or metric not in candidate:
                incomplete_metrics.append(metric)

                comparisons[metric] = {
                    "status": "not_compared",
                    "reason": "Metric is missing from one experiment."
                }
                continue

            if metric not in self.rules:
                raise ValueError(
                    f"No regression rule configured for metric: {metric}"
                )

            baseline_value = baseline[metric]
            candidate_value = candidate[metric]

            for value in (baseline_value, candidate_value):
                if (
                    not isinstance(value, (int, float))
                    or isinstance(value, bool)
                    or not math.isfinite(value)
                ):
                    raise ValueError(
                        f"Invalid numeric value for metric: {metric}"
                    )

            rule = self.rules[metric]
            direction = rule["direction"]
            tolerance = rule.get("tolerance", 0.0)

            delta = candidate_value - baseline_value

            if direction == "higher":
                is_regression = delta < -tolerance
                is_improvement = delta > 0
            else:
                is_regression = delta > tolerance
                is_improvement = delta < 0

            if is_regression:
                status = "regression"
                regressions.append(metric)

            elif is_improvement:
                status = "improvement"
                improvements.append(metric)

            else:
                status = "stable"

            comparisons[metric] = {
                "baseline": baseline_value,
                "candidate": candidate_value,
                "delta": delta,
                "direction": direction,
                "tolerance": tolerance,
                "status": status
            }

        if regressions:
            overall_status = "regression"
        elif incomplete_metrics:
            overall_status = "incomplete"
        else:
            overall_status = "passed"

        return {
            "status": overall_status,
            "baseline_metrics": len(baseline),
            "candidate_metrics": len(candidate),
            "regression_count": len(regressions),
            "improved_count": len(improvements),
            "incomplete_count": len(incomplete_metrics),
            "regressions": regressions,
            "improvements": improvements,
            "incomplete_metrics": incomplete_metrics,
            "comparisons": comparisons
        }