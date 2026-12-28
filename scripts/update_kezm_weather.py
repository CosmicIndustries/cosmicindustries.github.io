#!/usr/bin/env python3
"""Refresh the KEZM METAR/TAF snapshot from the Aviation Weather Center API.

The AWC API does not permit browser cross-origin requests. This small scheduled
server-side fetch keeps the public static dashboard free of client-side proxies.
Only one airport is queried; do not broaden the request without reviewing AWC
rate limits and usage guidance.
"""
from __future__ import annotations
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "kezm" / "data" / "aviation-weather.json"
BASE = "https://aviationweather.gov/api/site"
HEADERS = {
    "User-Agent": "KEZM-Safety-PublicDashboard/1.0 (single-station public weather snapshot)",
    "Accept": "application/json",
}

def fetch_product(name: str):
    url = f"{BASE}/{name}?ids=KEZM&format=json"
    request = Request(url, headers=HEADERS)
    try:
        with urlopen(request, timeout=25) as response:
            body = response.read(1_000_000)
            if not body:
                return [], True
            value = json.loads(body.decode("utf-8"))
    except HTTPError as exc:
        if exc.code == 204:
            return [], True
        raise RuntimeError(f"{name} API returned HTTP {exc.code}") from exc
    except (URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"{name} API request failed: {exc}") from exc
    if isinstance(value, list):
        records = value
    elif isinstance(value, dict):
        records = value.get("data") if isinstance(value.get("data"), list) else [value]
    else:
        raise RuntimeError(f"{name} API returned an unexpected JSON shape")
    return records, True

def main() -> int:
    try:
        previous = json.loads(OUTPUT.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        previous = {
            "schema_version": 1, "station": "KEZM", "metar": [], "taf": [],
            "poll_status": "AWAITING_FIRST_POLL", "updated_at": None
        }

    failures = []
    fresh = {}
    for product in ("metar", "taf"):
        try:
            fresh[product], _ = fetch_product(product)
        except RuntimeError as exc:
            failures.append(str(exc))

    updated = dict(previous)
    if len(failures) == 0:
        changed = any(fresh[key] != previous.get(key, []) for key in ("metar", "taf"))
        updated["metar"] = fresh["metar"]
        updated["taf"] = fresh["taf"]
        updated["provider"] = "Aviation Weather Center Data API"
        updated["poll_provider"] = "Aviation Weather Center Data API"
        updated["poll_status"] = "OK"
        updated.pop("last_error", None)
        if changed or not previous.get("updated_at"):
            updated["updated_at"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    else:
        updated["poll_status"] = "DEGRADED"
        updated["last_error"] = "; ".join(failures)[:400]
        # Preserve last known products; never replace known data with a failed fetch.
        updated.setdefault("metar", previous.get("metar", []))
        updated.setdefault("taf", previous.get("taf", []))

    updated["schema_version"] = 1
    updated["station"] = "KEZM"
    updated["sources"] = {
        "automated_api_docs": "https://aviationweather.gov/data/api/",
        "metar_endpoint": f"{BASE}/metar?ids=KEZM&format=json",
        "taf_endpoint": f"{BASE}/taf?ids=KEZM&format=json",
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(updated, indent=2, ensure_ascii=False) + "\n"
    old = OUTPUT.read_text(encoding="utf-8") if OUTPUT.exists() else ""
    if serialized != old:
        OUTPUT.write_text(serialized, encoding="utf-8")
        print("KEZM weather snapshot updated.")
    else:
        print("KEZM weather products unchanged; no commit required.")
    if failures:
        print("Feed degraded: " + "; ".join(failures), file=sys.stderr)
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
