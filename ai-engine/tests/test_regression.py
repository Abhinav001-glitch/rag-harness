import pytest
from app.regression.regression_detector import RegressionDetector

@pytest.fixture
def detector():
    return RegressionDetector()

def test_no_regression(detector):
    baseline = {"faithfulness":0.90,
                "answer_relevance":0.85}
    candidate = {"faithfulness":0.92,
                 "answer_relevance":0.87}
    result = detector.compare(baseline, candidate)
    assert result["status"] =='passed'
    assert result["regression_count"]==0
    assert result["improved_count"]==2

def test_regression_detected(detector):
    baseline = {"faithfulness": 0.95,
        "answer_relevance": 0.90}
    candidate = {"faithfulness": 0.80,
        "answer_relevance": 0.88}
    result = detector.compare(baseline, candidate)
    assert result["status"] == "regression"
    assert "faithfulness" in result["regressions"]

def test_tolerance_threshold(detector):
    baseline = {"faithfulness": 0.90}
    candidate = {"faithfulness": 0.87}
    result = detector.compare(baseline, candidate)
    assert result["status"] == "passed"
    assert result["comparisons"]["faithfulness"]["status"] == "stable"

def test_lower_is_better_metric():
    detector = RegressionDetector()
    baseline = {"latency": 2.0}
    candidate = {"latency": 3.0}
    result = detector.compare(baseline, candidate)
    assert result["status"] == "regression"

def test_latency_improvement():
    detector = RegressionDetector()
    baseline = {"latency": 3.0}
    candidate = {"latency": 2.0}
    result = detector.compare(baseline, candidate)
    assert result["status"] == "passed"
    assert "latency" in result["improvements"]

def test_missing_metric(detector):
    baseline = {"faithfulness": 0.90,
        "answer_relevance": 0.85}
    candidate = {"faithfulness": 0.92}
    result = detector.compare(baseline, candidate)
    assert result["status"] == "incomplete"
    assert "answer_relevance" in result["incomplete_metrics"]

def test_invalid_metric_value(detector):
    baseline = {"faithfulness": 0.90}
    candidate = {"faithfulness": float("nan")}
    with pytest.raises(ValueError):
        detector.compare(baseline, candidate)

def test_unknown_metric(detector):
    baseline = {"unknown_metric": 0.90}
    candidate = {"unknown_metric": 0.95}
    with pytest.raises(ValueError):
        detector.compare(baseline, candidate)

def test_empty_experiment(detector):
    with pytest.raises(ValueError):
        detector.compare({}, {"faithfulness": 0.90})

def test_invalid_custom_rule():
    with pytest.raises(ValueError):
        RegressionDetector({"faithfulness": {
                "direction": "sideways",
                "tolerance": 0.05}
        })