"""
Representative unit tests for Leetrack's audio scoring engine and FastAPI endpoints.

Runs completely offline using the synthetic mock fixture in `fixtures/sample_analysis_response.json`
— no audio files, Supabase credentials, or external AI API keys required.

Run from the repository root:
    pytest api/tests/test_scoring_and_api.py
"""

import json
from pathlib import Path

from fastapi.testclient import TestClient

from api.analysis.scoring import (
    calculate_completion_score,
    calculate_completion_score_detailed,
)
from api.main import app


FIXTURE_PATH = (
    Path(__file__).resolve().parents[2] / "fixtures" / "sample_analysis_response.json"
)


def _load_fixture() -> dict:
    with FIXTURE_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def test_health_endpoint():
    client = TestClient(app)
    res = client.get("/")
    assert res.status_code == 200
    body = res.json()
    assert body["version"] == "2.0.0"
    assert "running" in body["status"].lower()


def test_completion_score_on_complete_arrangement():
    fixture = _load_fixture()
    sections = fixture["structure"]["sections"]
    basic_features = fixture["basic_features"]

    detailed = calculate_completion_score_detailed(
        sections=sections,
        basic_features=basic_features,
        genre="Future Bass",
    )

    assert 0 <= detailed["total"] <= 100
    assert detailed["total"] >= 75, "A full 6-section arrangement should score high"
    assert detailed["arrangement_fullness"] > 0
    assert detailed["energy_flow"] > 0
    assert detailed["duration_completeness"] == 15.0

    # Convenience wrapper returns the same integer total
    assert (
        calculate_completion_score(sections, basic_features, "Future Bass")
        == detailed["total"]
    )


def test_completion_score_penalizes_short_single_loop():
    short_loop_sections = [{"name": "Drop", "start": 0.0, "end": 16.0, "bars": 8}]
    flat_features = {
        "bpm": 128.0,
        "key": "C minor",
        "duration_seconds": 16.0,
        "energy_curve": [0.7, 0.71, 0.7, 0.69, 0.7],
    }

    score = calculate_completion_score(short_loop_sections, flat_features, "House")
    assert score < 50, "A short flat loop should receive a low completion score"


def test_score_endpoint_mode_b_precomputed():
    fixture = _load_fixture()
    client = TestClient(app)

    res = client.post(
        "/score",
        json={
            "sections": fixture["structure"]["sections"],
            "basic_features": fixture["basic_features"],
            "genre": "Future Bass",
        },
    )
    assert res.status_code == 200
    payload = res.json()
    assert payload["success"] is True
    assert 0 <= payload["completion_score"] <= 100
    assert "arrangement_fullness" in payload["breakdown"]
    assert "energy_flow" in payload["breakdown"]


def test_score_endpoint_validation_error_when_empty():
    client = TestClient(app)
    res = client.post("/score", json={})
    assert res.status_code == 422
