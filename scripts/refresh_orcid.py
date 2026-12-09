#!/usr/bin/env python3
"""Refresh data/publications-cache.json from the ORCID Public API.

Standard library only. Run from the repository root:

    python scripts/refresh_orcid.py

The output uses the same format as assets/js/orcid.js, which reads this file when
the live ORCID call fails. The file is rewritten only when the list of works has
changed, so the weekly GitHub Action commits only real changes.

ORCID often has no author list for a work. For those, author names are taken from
Crossref by DOI (one request per second) and marked "authorsSource": "crossref".
The website also uses these names to fill gaps in the live ORCID list.
"""

import html
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ORCID_ID = "0000-0003-2985-7115"
API = f"https://pub.orcid.org/v3.0/{ORCID_ID}"
BULK_SIZE = 100
OUT = Path(__file__).resolve().parent.parent / "data" / "publications-cache.json"


def get_json(url, tries=3):
    req = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": "lab-website-orcid-refresh"})
    for attempt in range(1, tries + 1):
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.load(resp)
        except (urllib.error.URLError, TimeoutError) as err:
            if attempt == tries:
                raise
            print(f"  retry {attempt} after error: {err}", file=sys.stderr)
            time.sleep(3 * attempt)


def val(obj, *path):
    for key in path:
        if not isinstance(obj, dict):
            return None
        obj = obj.get(key)
    return obj


def clean_text(s):
    """Plain text from an ORCID field.

    Some ORCID records carry markup, e.g. a title with <i>TP73-AS1</i> or a
    journal named "Cell Death &amp; Disease". The site shows these fields as
    text, so tags are removed and entities decoded here. Tags are stripped
    before entities are decoded, so an escaped "&lt;i&gt;" survives as text.
    """
    if not s:
        return s
    s = re.sub(r"<[^>]+>", "", str(s))
    s = html.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def clean_doi(doi):
    if not doi:
        return None
    doi = str(doi).strip()
    for prefix in ("https://doi.org/", "http://doi.org/", "https://dx.doi.org/", "http://dx.doi.org/", "doi:"):
        if doi.lower().startswith(prefix):
            doi = doi[len(prefix):].strip()
    return doi or None


def parse_summary(s):
    doi = None
    for ext in val(s, "external-ids", "external-id") or []:
        if (ext.get("external-id-type") or "").lower() == "doi":
            d = clean_doi(ext.get("external-id-value"))
            if d and (doi is None or ext.get("external-id-relationship") == "self"):
                doi = d
    return {
        "putCode": s.get("put-code"),
        "title": clean_text(val(s, "title", "title", "value")) or "Untitled",
        "journal": clean_text(val(s, "journal-title", "value")),
        "year": val(s, "publication-date", "year", "value"),
        "month": val(s, "publication-date", "month", "value"),
        "day": val(s, "publication-date", "day", "value"),
        "type": s.get("type"),
        "doi": doi,
        "url": val(s, "url", "value"),
        "authors": None,
    }


def fetch_works():
    data = get_json(f"{API}/works")
    works = []
    for group in data.get("group") or []:
        summaries = group.get("work-summary") or []
        if summaries:
            works.append(parse_summary(summaries[0]))  # first summary = preferred version
    if not works:
        raise RuntimeError("ORCID returned no works")

    by_code = {w["putCode"]: w for w in works}
    codes = list(by_code)
    for i in range(0, len(codes), BULK_SIZE):
        chunk = ",".join(str(c) for c in codes[i:i + BULK_SIZE])
        bulk = get_json(f"{API}/works/{chunk}")
        for item in bulk.get("bulk") or []:
            work = item.get("work")
            if not work or work.get("put-code") not in by_code:
                continue
            target = by_code[work["put-code"]]
            names = [clean_text(val(c, "credit-name", "value")) for c in (val(work, "contributors", "contributor") or [])]
            names = [n for n in names if n]
            if names:
                target["authors"] = names
            if not target["journal"]:
                target["journal"] = clean_text(val(work, "journal-title", "value"))
    return works


def crossref_authors(doi):
    """Author names for one DOI from Crossref, or None."""
    try:
        data = get_json(f"https://api.crossref.org/works/{urllib.parse.quote(doi, safe='/')}", tries=2)
    except Exception as err:  # Crossref is optional; never fail the refresh because of it
        print(f"  Crossref lookup failed for {doi}: {err}", file=sys.stderr)
        return None
    names = []
    for a in val(data, "message", "author") or []:
        name = " ".join(p for p in (a.get("given"), a.get("family")) if p) or a.get("name")
        if name:
            names.append(name)
    return names or None


def fill_missing_authors(works):
    """ORCID often has no contributor list. Fill gaps from Crossref, slowly (1 request/second)."""
    missing = [w for w in works if not w["authors"] and w["doi"]]
    for w in missing:
        names = crossref_authors(w["doi"])
        if names:
            w["authors"] = names
            w["authorsSource"] = "crossref"
        time.sleep(1)
    return len(missing)


def main():
    works = fetch_works()
    asked = fill_missing_authors(works)
    print(f"Asked Crossref for authors of {asked} works.")
    old_works = None
    if OUT.exists():
        try:
            old_works = json.loads(OUT.read_text(encoding="utf-8")).get("works")
        except (ValueError, OSError):
            old_works = None

    if old_works == works:
        print(f"No change ({len(works)} works); {OUT.name} left as is.")
        return

    out = {
        "source": "orcid",
        "orcid": ORCID_ID,
        "fetched": datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        "works": works,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    years = sorted(int(w["year"]) for w in works if w.get("year"))
    span = f", {years[0]}–{years[-1]}" if years else ""
    with_authors = sum(1 for w in works if w["authors"])
    print(f"Wrote {len(works)} works{span} ({with_authors} with authors) to {OUT}")


if __name__ == "__main__":
    main()
