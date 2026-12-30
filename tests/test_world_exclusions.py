"""Duplicate catalogue records are listed, cited, and dropped on rebuild."""

import json

from ai_archaeology.world.exclusions import (
    EXCLUSIONS_PATH,
    drop_excluded,
    exclusion_problems,
    load_exclusions,
)
from ai_archaeology.world.featured import load_featured
from ai_archaeology.world.records import WorldSite


def _site(site_id: str) -> WorldSite:
    return WorldSite(
        id=site_id, name="Example", lon=1.0, lat=2.0, source="wikidata",
        licence="CC0", attribution="Wikidata", sourceUrl=f"https://www.wikidata.org/wiki/{site_id}",
    )


def test_committed_exclusions_cite_a_source_and_keep_a_different_item():
    exclusions = load_exclusions()
    featured = {monument["qid"] for monument in load_featured()}
    assert exclusions
    assert set(exclusions).isdisjoint(featured)
    for site_id, entry in exclusions.items():
        assert entry["keptId"] not in exclusions
        assert entry["source"].startswith("https://")
        assert entry["reason"]
        assert site_id != entry["keptId"]
    text = EXCLUSIONS_PATH.read_text(encoding="utf-8").lower()
    for key in ('"lat"', '"lon"', '"lng"', '"latitude"', '"longitude"', '"coordinates"'):
        assert key not in text


def test_excluded_ids_are_dropped_and_the_kept_item_stays():
    kept, dropped = drop_excluded([_site("Q118133735"), _site("Q134611641"), _site("Q1")])
    assert [site.id for site in kept] == ["Q118133735", "Q1"]
    assert dropped == ["Q134611641"]


def test_exclusion_validation_names_each_broken_rule():
    valid = {
        "keptId": "Q2",
        "source": "https://www.wikidata.org/wiki/Q1",
        "reason": "Duplicate of Q2.",
    }
    assert exclusion_problems({"Q1": valid}) == []
    broken = {
        "not-a-qid": valid,
        "Q3": {**valid, "keptId": "Q3"},
        "Q4": {**valid, "source": "http://example.org"},
        "Q5": {**valid, "reason": ""},
        "Q6": {"keptId": "Q2"},
    }
    assert len(exclusion_problems(broken)) == 5
    assert exclusion_problems([]) == ["exclusions must be an object keyed by site id"]


def test_exclusions_file_is_json_object():
    payload = json.loads(EXCLUSIONS_PATH.read_text(encoding="utf-8"))
    assert isinstance(payload, dict)
