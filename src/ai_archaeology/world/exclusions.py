"""Published catalogue records dropped on every rebuild.

A Wikidata harvest can return two items for one place. When the extra item is a
duplicate or a mislocated copy, it is listed here and removed after the merge,
so a later rebuild does not put the second pin back. The file carries no
coordinates.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from ai_archaeology.world.records import WorldSite

EXCLUSIONS_PATH = Path(__file__).with_name("catalogue_exclusions.json")
FIELDS = ("keptId", "source", "reason")
QID = re.compile(r"^Q\d+$")


def load_exclusions(path: Path = EXCLUSIONS_PATH) -> dict[str, dict]:
    exclusions = json.loads(path.read_text(encoding="utf-8"))
    problems = exclusion_problems(exclusions)
    if problems:
        raise ValueError("catalogue exclusions are invalid: " + "; ".join(problems[:10]))
    return exclusions


def exclusion_problems(exclusions: dict) -> list[str]:
    """Every rule the exclusion list breaks, as readable lines. Empty means valid."""
    problems = []
    if not isinstance(exclusions, dict):
        return ["exclusions must be an object keyed by site id"]
    for site_id, entry in exclusions.items():
        if not QID.match(str(site_id)):
            problems.append(f"{site_id}: missing or malformed QID")
        if not isinstance(entry, dict) or set(entry) != set(FIELDS):
            problems.append(f"{site_id}: fields differ from the exclusion schema")
            continue
        kept_id = str(entry.get("keptId") or "")
        if not QID.match(kept_id) or kept_id == site_id:
            problems.append(f"{site_id}: keptId must be a different Wikidata QID")
        source = str(entry.get("source") or "")
        if not source.startswith("https://"):
            problems.append(f"{site_id}: source must be an https address")
        if not str(entry.get("reason") or "").strip():
            problems.append(f"{site_id}: reason is empty")
    return problems


def drop_excluded(sites: list[WorldSite], exclusions: dict[str, dict] | None = None) -> tuple[list[WorldSite], list[str]]:
    """Sites with excluded ids removed. Returns the kept sites and the ids that were present."""
    excluded = load_exclusions() if exclusions is None else exclusions
    dropped = [site.id for site in sites if site.id in excluded]
    kept = [site for site in sites if site.id not in excluded]
    return kept, dropped
