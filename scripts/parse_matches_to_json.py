#!/usr/bin/env python3
"""
Parse PopFlash match .md exports into structured JSON.

Run from repo root: python3 scripts/parse_matches_to_json.py
Outputs: data/matches/match-*.json, data/players.json, data/summary.json
"""

from __future__ import annotations

import json
import os
import re
from collections import defaultdict
from glob import glob
from typing import Any

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MD_DIR = os.path.join(BASE, "matches")
OUT = os.path.join(BASE, "data")


def safe_float(s: str, default: float = 0.0) -> float:
    try:
        return float(s)
    except (TypeError, ValueError):
        return default


def safe_int(s: str, default: int = 0) -> int:
    try:
        return int(float(s))
    except (TypeError, ValueError):
        return default


def parse_hs_cell(s: str) -> float:
    """PopFlash HS column: '.200' = 20% headshots."""
    s = s.strip()
    if s.startswith("."):
        return round(safe_float("0" + s) * 100, 1)
    if s.endswith("%"):
        return safe_float(s[:-1])
    return safe_float(s)


def parse_pct_cell(s: str) -> float:
    """'83%' -> 83.0 ; '143%' -> 143.0"""
    s = s.strip()
    if s.endswith("%"):
        return safe_float(s[:-1])
    return safe_float(s)


def extract_player_uid(line: str) -> tuple[str, str] | None:
    """Last [name](/user/id) wins (skips [emoji](/pricing) etc.)."""
    matches = list(re.finditer(r"\[([^\]]+)\]\(/user/(\d+)\)", line))
    if not matches:
        return None
    m = matches[-1]
    return m.group(1).strip(), m.group(2)


def split_row(line: str) -> list[str]:
    """Split table row on |; strip cells."""
    return [c.strip() for c in line.split("|")]


# ── row parsers: first cell is player junk, cols[1+] are data ──────────────


def parse_basic(cols: list[str]) -> dict[str, Any] | None:
    if len(cols) < 11:
        return None
    try:
        return {
            "K": safe_int(cols[1]),
            "A": safe_int(cols[2]),
            "D": safe_int(cols[3]),
            "ADR": safe_float(cols[4]),
            "HLTV": safe_float(cols[5]),
            "CK": safe_int(cols[6]),
            "HS_pct": parse_hs_cell(cols[7]),
            "UD": safe_int(cols[8]),
            "TAR": cols[9],
            "RP": safe_int(cols[10]),
        }
    except (IndexError, ValueError):
        return None


def parse_flash(cols: list[str]) -> dict[str, Any] | None:
    if len(cols) < 9:
        return None
    return {
        "FA": safe_int(cols[1]),
        "FT": safe_int(cols[2]),
        "FEH": safe_int(cols[3]),
        "FEP_pct": parse_pct_cell(cols[4]),
        "FED": safe_float(cols[5]),
        "FTH": safe_int(cols[6]),
        "FTP_pct": parse_pct_cell(cols[7]),
        "FTD": safe_float(cols[8]),
    }


def parse_kills(cols: list[str]) -> dict[str, Any] | None:
    if len(cols) < 12:
        return None
    return {
        "AWP_kills": safe_int(cols[1]),
        "k1": safe_int(cols[2]),
        "k2": safe_int(cols[3]),
        "k3": safe_int(cols[4]),
        "k4": safe_int(cols[5]),
        "k5": safe_int(cols[6]),
        "cl_1v1": safe_int(cols[7]),
        "cl_1v2": safe_int(cols[8]),
        "cl_1v3": safe_int(cols[9]),
        "cl_1v4": safe_int(cols[10]),
        "cl_1v5": safe_int(cols[11]),
    }


def parse_trade(cols: list[str]) -> dict[str, Any] | None:
    if len(cols) < 8:
        return None
    kast = cols[1].strip()
    if not kast.endswith("%"):
        return None
    return {
        "KAST_pct": parse_pct_cell(kast),
        "TR": safe_int(cols[2]),
        "TRK": safe_int(cols[3]),
        "TRD": safe_int(cols[4]),
        "DT_pct": parse_pct_cell(cols[5]),
        "KT_pct": parse_pct_cell(cols[6]),
        "TK_pct": parse_pct_cell(cols[7]),
    }


def parse_shots(cols: list[str]) -> dict[str, Any] | None:
    if len(cols) < 11:
        return None
    return {
        "RF": safe_int(cols[1]),
        "RH": safe_int(cols[2]),
        "HD": safe_int(cols[3]),
        "UT": safe_int(cols[4]),
        "LT": safe_int(cols[5]),
        "RA": safe_int(cols[6]),
        "LA": safe_int(cols[7]),
        "RL": safe_int(cols[8]),
        "LL": safe_int(cols[9]),
        "DD": safe_int(cols[10]),
    }


def parse_extra(cols: list[str]) -> dict[str, Any] | None:
    if len(cols) < 12:
        return None
    return {
        "FK": safe_int(cols[1]),
        "FD": safe_int(cols[2]),
        "SK": safe_int(cols[3]),
        "SD": safe_int(cols[4]),
        "PK": safe_int(cols[5]),
        "PD": safe_int(cols[6]),
        "NK": safe_int(cols[7]),
        "ND": safe_int(cols[8]),
        "KARE": safe_float(cols[9]),
        "DARE": safe_float(cols[10]),
        "SR": safe_int(cols[11]),
    }


SECTION_HANDLERS: dict[str, Any] = {
    "BASIC STATS": parse_basic,
    "FLASH STATS": parse_flash,
    "KILLS": parse_kills,
    "TRADE INFO": parse_trade,
    "SHOTS FIRED": parse_shots,
    "EXTRA STATS": parse_extra,
}


def parse_meta(text: str) -> dict[str, str]:
    """
    COMPLETEDde_dust2PragueFeb 21 · 3:53 PMCS2MR12
    Map = de_* (underscore + alnum), location = city name, then Mon DD.
    """
    m = re.search(
        r"COMPLETED(de_[a-z0-9_]+)"  # map
        r"([A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ\s\-']*)"  # city (incl. Düsseldorf)
        r"(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+"
        r"(\d{1,2})",
        text,
    )
    if not m:
        return {"map": "unknown", "location": "unknown", "date": "unknown"}
    return {
        "map": m.group(1),
        "location": m.group(2).strip(),
        "date": f"{m.group(3)} {m.group(4)}",
    }


def parse_score_block(text: str) -> dict[str, Any]:
    """
    Trdelnik
    <blank>
    Team1Name
    round_score_1
    team_damage_1 (optional aggregate)
    VS
    Team2Name
    round_score_2
    team_damage_2
    """
    m = re.search(
        r"Trdelnik\s*\n\s*\n"
        r"([^\n]+)\s*\n\s*"  # team1 name
        r"(\d+)\s*\n\s*"  # team1 rounds
        r"(\d+)\s*\n\s*"  # team1 dmg (or stat)
        r"VS\s*\n\s*"
        r"([^\n]+)\s*\n\s*"  # team2 name
        r"(\d+)\s*\n\s*"  # team2 rounds
        r"(\d+)",
        text,
        re.MULTILINE,
    )
    if not m:
        return {
            "team1_name": "Team 1",
            "team2_name": "Team 2",
            "team1_score": 0,
            "team2_score": 0,
            "team1_damage": None,
            "team2_damage": None,
        }
    return {
        "team1_name": m.group(1).strip(),
        "team2_name": m.group(4).strip(),
        "team1_score": int(m.group(2)),
        "team2_score": int(m.group(5)),
        "team1_damage": int(m.group(3)),
        "team2_damage": int(m.group(6)),
    }


def parse_match_file(fpath: str) -> dict[str, Any]:
    mid = os.path.basename(fpath).replace("match-", "").replace(".md", "")
    with open(fpath, encoding="utf-8") as f:
        text = f.read()

    meta = parse_meta(text)
    score = parse_score_block(text)

    lines = [ln.strip() for ln in text.splitlines()]
    section_counts: dict[str, int] = defaultdict(int)
    current_section: str | None = None
    current_team_idx = 0
    # players_data[team][name] = merged dict
    players_data: list[dict[str, dict[str, Any]]] = [defaultdict(dict), defaultdict(dict)]

    def header_key(line: str) -> str | None:
        for key in SECTION_HANDLERS:
            if line.startswith(key + "|") or line == key:
                return key
        return None

    for line in lines:
        if not line or line.startswith("---"):
            continue
        if line.startswith("[Homepage]"):
            current_section = None
            continue

        hk = header_key(line)
        if hk:
            section_counts[hk] += 1
            current_section = hk
            current_team_idx = 0 if section_counts[hk] == 1 else 1
            continue

        if current_section is None or current_section not in SECTION_HANDLERS:
            continue

        pu = extract_player_uid(line)
        if not pu:
            continue
        name, uid = pu
        cols = split_row(line)
        if len(cols) < 2:
            continue

        handler = SECTION_HANDLERS[current_section]
        parsed = handler(cols)
        if not parsed:
            continue

        bucket = players_data[current_team_idx][name]
        bucket["name"] = name
        bucket["uid"] = uid
        bucket.update(parsed)

    def finalize_roster(team_dict: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
        roster: list[dict[str, Any]] = []
        for stats in team_dict.values():
            if "K" not in stats or "RP" not in stats:
                continue
            K = stats["K"]
            D = stats.get("D", 0)
            A = stats.get("A", 0)
            RP = stats.get("RP", 1) or 1
            stats["KD"] = round(K / D, 2) if D else 0.0
            stats["KPR"] = round(K / RP, 3)
            stats["DPR"] = round(D / RP, 3)
            stats["APR"] = round(A / RP, 3)
            roster.append(stats)
        roster.sort(key=lambda p: p.get("HLTV", 0), reverse=True)
        return roster

    t1 = finalize_roster(players_data[0])
    t2 = finalize_roster(players_data[1])

    s1, s2 = score["team1_score"], score["team2_score"]
    if s1 > s2:
        winner = "team1"
    elif s2 > s1:
        winner = "team2"
    else:
        winner = "draw"

    return {
        "id": mid,
        "url": f"https://popflash.site/match/{mid}",
        "map": meta["map"],
        "location": meta["location"],
        "date": meta["date"],
        "team1_name": score["team1_name"],
        "team2_name": score["team2_name"],
        "team1_score": s1,
        "team2_score": s2,
        "team1_damage": score.get("team1_damage"),
        "team2_damage": score.get("team2_damage"),
        "winner": winner,
        "team1": t1,
        "team2": t2,
    }


def aggregate_players(all_matches: list[dict[str, Any]]) -> list[dict[str, Any]]:
    agg: dict[str, dict[str, Any]] = defaultdict(
        lambda: {
            "name": "",
            "uid": "",
            "matches": 0,
            "rounds": 0,
            "wins": 0,
            "losses": 0,
            "K": 0,
            "A": 0,
            "D": 0,
            "UD": 0,
            "CK": 0,
            "FK": 0,
            "FD": 0,
            "AWP_kills": 0,
            "k1": 0,
            "k2": 0,
            "k3": 0,
            "k4": 0,
            "k5": 0,
            "cl_1v1": 0,
            "cl_1v2": 0,
            "cl_1v3": 0,
            "cl_1v4": 0,
            "cl_1v5": 0,
            "_ADR": [],
            "_HLTV": [],
            "_KAST": [],
            "_HS": [],
            "maps": defaultdict(int),
            "match_log": [],
        }
    )

    for m in all_matches:
        for side_idx, (roster, my_score, opp_score) in enumerate(
            [
                (m["team1"], m["team1_score"], m["team2_score"]),
                (m["team2"], m["team2_score"], m["team1_score"]),
            ]
        ):
            won = my_score > opp_score
            for p in roster:
                name = p["name"]
                a = agg[name]
                a["name"] = name
                a["uid"] = p.get("uid", "")
                a["matches"] += 1
                rp = p.get("RP", 0)
                a["rounds"] += rp
                if won:
                    a["wins"] += 1
                else:
                    a["losses"] += 1
                for stat in [
                    "K",
                    "A",
                    "D",
                    "UD",
                    "CK",
                    "FK",
                    "FD",
                    "AWP_kills",
                    "k1",
                    "k2",
                    "k3",
                    "k4",
                    "k5",
                    "cl_1v1",
                    "cl_1v2",
                    "cl_1v3",
                    "cl_1v4",
                    "cl_1v5",
                ]:
                    a[stat] += p.get(stat, 0)
                if p.get("ADR"):
                    a["_ADR"].append(p["ADR"])
                if p.get("HLTV"):
                    a["_HLTV"].append(p["HLTV"])
                if p.get("KAST_pct") is not None:
                    a["_KAST"].append(p["KAST_pct"])
                if p.get("HS_pct") is not None:
                    a["_HS"].append(p["HS_pct"])
                a["maps"][m["map"]] += 1
                a["match_log"].append(
                    {
                        "match_id": m["id"],
                        "map": m["map"],
                        "date": m["date"],
                        "K": p.get("K", 0),
                        "D": p.get("D", 0),
                        "A": p.get("A", 0),
                        "RP": rp,
                        "ADR": p.get("ADR", 0),
                        "HLTV": p.get("HLTV", 0),
                        "KAST_pct": p.get("KAST_pct"),
                        "win": won,
                    }
                )

    out: list[dict[str, Any]] = []
    for name, a in agg.items():
        if a["matches"] == 0 or a["rounds"] == 0:
            continue
        R, M = a["rounds"], a["matches"]
        K, Dtot = a["K"], a["D"] or 1
        row = {
            "name": name,
            "uid": a["uid"],
            "matches": M,
            "rounds": R,
            "wins": a["wins"],
            "losses": a["losses"],
            "win_pct": round(a["wins"] / M * 100, 1),
            "K": a["K"],
            "A": a["A"],
            "D": a["D"],
            "UD": a["UD"],
            "CK": a["CK"],
            "FK": a["FK"],
            "FD": a["FD"],
            "AWP_kills": a["AWP_kills"],
            "k1": a["k1"],
            "k2": a["k2"],
            "k3": a["k3"],
            "k4": a["k4"],
            "k5": a["k5"],
            "cl_1v1": a["cl_1v1"],
            "cl_1v2": a["cl_1v2"],
            "cl_1v3": a["cl_1v3"],
            "cl_1v4": a["cl_1v4"],
            "cl_1v5": a["cl_1v5"],
            "KPR": round(a["K"] / R, 3),
            "DPR": round(a["D"] / R, 3),
            "APR": round(a["A"] / R, 3),
            "KD": round(a["K"] / Dtot, 2),
            "avg_HLTV": round(sum(a["_HLTV"]) / len(a["_HLTV"]), 3) if a["_HLTV"] else 0,
            "avg_ADR": round(sum(a["_ADR"]) / len(a["_ADR"]), 1) if a["_ADR"] else 0,
            "avg_KAST_pct": round(sum(a["_KAST"]) / len(a["_KAST"]), 1) if a["_KAST"] else 0,
            "avg_HS_pct": round(sum(a["_HS"]) / len(a["_HS"]), 1) if a["_HS"] else 0,
            "maps": dict(a["maps"]),
            "match_log": sorted(a["match_log"], key=lambda x: x["match_id"]),
        }
        out.append(row)

    out.sort(key=lambda p: p["avg_HLTV"], reverse=True)
    return out


def main() -> None:
    os.makedirs(os.path.join(OUT, "matches"), exist_ok=True)
    md_files = sorted(glob(os.path.join(MD_DIR, "match-*.md")))
    if not md_files:
        print("No match-*.md files in", MD_DIR)
        return

    all_matches: list[dict[str, Any]] = []
    for fpath in md_files:
        m = parse_match_file(fpath)
        all_matches.append(m)
        out_path = os.path.join(OUT, "matches", f"match-{m['id']}.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(m, f, ensure_ascii=False, indent=2)
        print(
            f"  ok match-{m['id']}.json  {m['map']}  {m['location']}  "
            f"{m['team1_score']}-{m['team2_score']}  ({len(m['team1'])}v{len(m['team2'])})"
        )

    players = aggregate_players(all_matches)
    with open(os.path.join(OUT, "players.json"), "w", encoding="utf-8") as f:
        json.dump(players, f, ensure_ascii=False, indent=2)
    print(f"\n  players.json  ({len(players)} players)")

    summary = {
        "total_matches": len(all_matches),
        "matches": [
            {
                "id": x["id"],
                "map": x["map"],
                "location": x["location"],
                "date": x["date"],
                "team1_name": x["team1_name"],
                "team2_name": x["team2_name"],
                "team1_score": x["team1_score"],
                "team2_score": x["team2_score"],
                "winner": x["winner"],
                "url": x["url"],
            }
            for x in all_matches
        ],
    }
    with open(os.path.join(OUT, "summary.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    print("  summary.json")


if __name__ == "__main__":
    main()
