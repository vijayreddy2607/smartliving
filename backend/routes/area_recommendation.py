from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal, Optional
import json, os

router = APIRouter()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "..", "data")
SESSION_FILE = os.path.join(DATA_DIR, "session_profiles.json")
AREAS_FILE = os.path.join(DATA_DIR, "areas.json")

# ─── Commute tolerance → max acceptable minutes ───────────────────────────────
_COMMUTE_MAX: dict[str, int] = {
    "Under 15 min": 15,
    "15-30 min": 30,
    "30-45 min": 45,
    "45+ min": 90,
}

# ─── Request / Response models ────────────────────────────────────────────────

class RecommendRequest(BaseModel):
    profile_id: Optional[str] = Field(None, description="ID of a saved profile (from POST /api/profile)")
    # Inline fields — required when profile_id is not provided
    job_location: Optional[Literal["Kharadi", "Viman Nagar", "Hadapsar", "Hinjewadi", "Baner"]] = None
    available_rent_budget: Optional[float] = Field(None, gt=0)
    commute_tolerance: Optional[Literal["Under 15 min", "15-30 min", "30-45 min", "45+ min"]] = None
    lifestyle_preference: Optional[Literal["Quiet & Peaceful", "Social & Active", "Flexible"]] = None


class AreaRecommendation(BaseModel):
    area_id: str
    name: str
    compatibility_score: int            # 0–100
    why_recommended: str
    avg_rent: int                        # cheapest practical option (PG or apartment)
    commute_time: int                    # minutes to job_location
    lifestyle_tags: list[str]
    safety_score: float
    overall_rating: float
    amenities: list[str]
    highlights: list[str]
    badge: Optional[str]                 # "Best Match 🏆", "Budget Pick 💰", "Closest Commute ⚡"
    score_breakdown: dict[str, float]    # individual dimension scores


class RecommendResponse(BaseModel):
    status: str
    job_location: str
    available_rent_budget: float
    recommended_areas: list[AreaRecommendation]


# ─── Scoring engine ───────────────────────────────────────────────────────────

def _score_area(
    area: dict,
    job_location: str,
    rent_budget: float,
    commute_tolerance: str,
    lifestyle_preference: str,
) -> tuple[int, dict[str, float]]:
    """
    Score a single area 0–100 across five weighted dimensions:
      30 pts  Rent fit
      30 pts  Commute score
      20 pts  Lifestyle match
      10 pts  Safety score
      10 pts  Overall rating
    Returns (total_score, breakdown_dict)
    """

    # ── 1. Rent Fit (30 pts) ──────────────────────────────────────────────────
    pg_rent = area["avg_rent_pg"]
    apt_rent = area["avg_rent_apartment"]
    # Use the cheaper practical option (PG if affordable, else apartment)
    cheapest = pg_rent

    if rent_budget >= apt_rent:
        rent_score = 30.0
    elif rent_budget >= pg_rent:
        # Partially affordable between PG and apartment
        ratio = (rent_budget - pg_rent) / max(apt_rent - pg_rent, 1)
        rent_score = 20.0 + ratio * 10.0
    else:
        # Under PG budget: partial credit, scaled by how close
        ratio = rent_budget / pg_rent
        rent_score = ratio * 20.0

    # ── 2. Commute Score (30 pts) ─────────────────────────────────────────────
    commute_mins = area["commute_times"].get(job_location, 60)
    max_mins = _COMMUTE_MAX.get(commute_tolerance, 30)

    if commute_mins <= 10:
        commute_score = 30.0
    elif commute_mins <= 20:
        commute_score = 26.0
    elif commute_mins <= 30:
        commute_score = 20.0
    elif commute_mins <= 45:
        commute_score = 12.0
    else:
        commute_score = 5.0

    # Bonus: within tolerance
    if commute_mins <= max_mins:
        commute_score = min(30.0, commute_score + 4.0)

    # ── 3. Lifestyle Match (20 pts) ───────────────────────────────────────────
    tags = area.get("lifestyle_tags", [])
    if lifestyle_preference == "Flexible":
        lifestyle_score = 16.0  # flexible people are fine anywhere
    elif lifestyle_preference in tags:
        lifestyle_score = 20.0
    else:
        lifestyle_score = 6.0

    # ── 4. Safety Score (10 pts) ──────────────────────────────────────────────
    safety_score = round((area["safety_score"] / 10.0) * 10.0, 1)

    # ── 5. Overall Rating (10 pts) ────────────────────────────────────────────
    rating_score = round((area["overall_rating"] / 5.0) * 10.0, 1)

    total = rent_score + commute_score + lifestyle_score + safety_score + rating_score
    total = min(100, round(total))

    breakdown = {
        "rent_fit": round(rent_score, 1),
        "commute": round(commute_score, 1),
        "lifestyle": round(lifestyle_score, 1),
        "safety": safety_score,
        "rating": rating_score,
    }
    return total, breakdown


def _why_recommended(
    area: dict,
    score: int,
    job_location: str,
    rent_budget: float,
    breakdown: dict[str, float],
) -> str:
    """Generate a natural language reason string."""
    commute = area["commute_times"].get(job_location, 60)
    pg = area["avg_rent_pg"]
    reasons = []

    if breakdown["commute"] >= 26:
        reasons.append(f"only {commute} min from {job_location}")
    if breakdown["rent_fit"] >= 25:
        reasons.append(f"rent comfortably within your ₹{int(rent_budget):,} budget")
    elif breakdown["rent_fit"] >= 18:
        reasons.append(f"PG options starting ₹{pg:,} — affordable")
    if breakdown["lifestyle"] == 20:
        reasons.append(f"matches your {area['lifestyle_tags'][0]} lifestyle")
    if breakdown["safety"] >= 9:
        reasons.append("very safe neighbourhood")
    if not reasons:
        reasons.append(f"{commute} min commute, safety score {area['safety_score']}/10")

    return ", ".join(r.capitalize() for r in reasons[:3]) + "."


def _assign_badges(areas: list[dict]) -> None:
    """Assign speciality badges to top 3 distinct winners."""
    if not areas:
        return
    areas[0]["badge"] = "Best Match 🏆"

    # Closest commute (exclude already-badged)
    sorted_commute = sorted(areas[1:], key=lambda a: a["commute_time"])
    if sorted_commute and sorted_commute[0].get("badge") is None:
        sorted_commute[0]["badge"] = "Closest Commute ⚡"

    # Budget pick
    sorted_budget = sorted(areas, key=lambda a: a["avg_rent"])
    for a in sorted_budget:
        if a.get("badge") is None:
            a["badge"] = "Budget Pick 💰"
            break


# ─── Route ────────────────────────────────────────────────────────────────────

@router.post("/recommend-areas", response_model=RecommendResponse)
async def recommend_areas(req: RecommendRequest):
    """
    Score all 8 Pune areas for the user's profile and return the top 3.
    Accepts a saved profile_id  OR  inline fields.
    """

    # ── Resolve profile fields ──
    if req.profile_id:
        if not os.path.exists(SESSION_FILE):
            raise HTTPException(status_code=404, detail="No saved profiles found.")
        with open(SESSION_FILE) as f:
            sessions: dict = json.load(f)
        if req.profile_id not in sessions:
            raise HTTPException(status_code=404, detail=f"Profile '{req.profile_id}' not found.")
        p = sessions[req.profile_id]
        job_location       = p["job_location"]
        rent_budget        = float(p["available_rent_budget"])
        commute_tolerance  = p["commute_tolerance"]
        lifestyle_pref     = p["lifestyle_preference"]
    else:
        missing = [
            k for k, v in {
                "job_location": req.job_location,
                "available_rent_budget": req.available_rent_budget,
                "commute_tolerance": req.commute_tolerance,
                "lifestyle_preference": req.lifestyle_preference,
            }.items() if v is None
        ]
        if missing:
            raise HTTPException(
                status_code=422,
                detail=f"Provide profile_id or these inline fields: {missing}",
            )
        job_location       = req.job_location
        rent_budget        = req.available_rent_budget
        commute_tolerance  = req.commute_tolerance
        lifestyle_pref     = req.lifestyle_preference

    # ── Load areas ──
    with open(AREAS_FILE) as f:
        areas: list[dict] = json.load(f)

    # ── Score every area ──
    scored: list[dict] = []
    for area in areas:
        total, breakdown = _score_area(
            area, job_location, rent_budget, commute_tolerance, lifestyle_pref
        )
        commute_mins = area["commute_times"].get(job_location, 60)
        why = _why_recommended(area, total, job_location, rent_budget, breakdown)
        avg_rent = area["avg_rent_pg"]  # cheapest practical option

        scored.append({
            "area_id": area["area_id"],
            "name": area["name"],
            "compatibility_score": total,
            "why_recommended": why,
            "avg_rent": avg_rent,
            "commute_time": commute_mins,
            "lifestyle_tags": area["lifestyle_tags"],
            "safety_score": area["safety_score"],
            "overall_rating": area["overall_rating"],
            "amenities": area["amenities"],
            "highlights": area["highlights"],
            "badge": None,
            "score_breakdown": breakdown,
        })

    # ── Sort and take top 3 ──
    scored.sort(key=lambda a: a["compatibility_score"], reverse=True)
    top3 = scored[:3]
    _assign_badges(top3)

    return RecommendResponse(
        status="success",
        job_location=job_location,
        available_rent_budget=round(rent_budget, 2),
        recommended_areas=[AreaRecommendation(**a) for a in top3],
    )
