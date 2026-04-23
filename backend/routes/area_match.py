from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal, Optional
import json
import os

router = APIRouter()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "..", "data")
SESSION_FILE = os.path.join(DATA_DIR, "session_profiles.json")

# ─── Commute tolerance → max acceptable minutes ───────────────────────────────
COMMUTE_MAX: dict[str, int] = {
    "Under 15 min": 15,
    "15-30 min": 30,
    "30-45 min": 45,
    "45+ min": 90,
}

# ─── Models ───────────────────────────────────────────────────────────────────

class AreaMatchRequest(BaseModel):
    profile_id: Optional[str] = Field(None, description="Use a saved profile by ID")
    # Inline profile fields (used when no profile_id is provided)
    job_location: Optional[Literal["Kharadi", "Viman Nagar", "Hadapsar", "Hinjewadi", "Baner"]] = None
    monthly_salary: Optional[float] = None
    monthly_emi: Optional[float] = Field(default=0)
    monthly_savings_goal: Optional[float] = Field(default=0)
    outside_spending_budget: Optional[float] = Field(default=0)
    commute_tolerance: Optional[Literal["Under 15 min", "15-30 min", "30-45 min", "45+ min"]] = None
    lifestyle_preference: Optional[Literal["Quiet & Peaceful", "Social & Active", "Flexible"]] = None
    food_preference: Optional[Literal["Veg Only", "Non-Veg", "Both"]] = None


class ScoreBreakdown(BaseModel):
    commute: float       # 0–30 pts
    budget: float        # 0–30 pts
    lifestyle: float     # 0–25 pts
    food: float          # 0–15 pts
    total: float         # 0–100 pts
    match_pct: int       # rounded percentage


class AreaResult(BaseModel):
    id: str
    name: str
    description: str
    commute_minutes: int
    rent_range_min: int
    rent_range_max: int
    highlights: list[str]
    safety_score: float
    connectivity: str
    lifestyle_tags: list[str]
    food_options: list[str]
    scores: ScoreBreakdown
    recommendation: str
    badge: Optional[str]  # "Best Match", "Budget Pick", "Closest Commute"


class AreaMatchResponse(BaseModel):
    status: str
    job_location: str
    available_rent_budget: float
    areas: list[AreaResult]
    top_pick_id: str


# ─── Scoring logic ────────────────────────────────────────────────────────────

def _score_area(
    area: dict,
    job_location: str,
    available_rent: float,
    commute_tolerance: str,
    lifestyle_preference: str,
    food_preference: str,
) -> ScoreBreakdown:
    """Score an area 0–100 across four weighted dimensions."""

    # 1. COMMUTE SCORE (30 pts)
    commute_mins = area["commute_times"].get(job_location, 60)
    max_mins = COMMUTE_MAX.get(commute_tolerance, 30)
    if commute_mins <= max_mins:
        # Full score if within tolerance, scale by how close to work
        commute_score = 30 * (1 - commute_mins / (max_mins + 1)) + 15
        commute_score = min(30, commute_score)
    else:
        # Partial score for being over tolerance
        overage = commute_mins - max_mins
        commute_score = max(0, 15 - (overage / 5))

    # 2. BUDGET SCORE (30 pts) — can they actually afford to live here?
    rent_min = area["rent_range"]["min"]
    rent_max = area["rent_range"]["max"]
    if available_rent >= rent_min:
        # They can afford the minimum; score improves as budget fits more of range
        afford_ratio = min(1.0, available_rent / rent_max)
        budget_score = 30 * afford_ratio
    else:
        # Can't even afford minimum — still give partial if close
        gap = rent_min - available_rent
        budget_score = max(0, 15 - (gap / 1000))

    # 3. LIFESTYLE SCORE (25 pts)
    area_tags = area.get("lifestyle_tags", [])
    if lifestyle_preference == "Flexible":
        lifestyle_score = 20  # Flexible people are okay anywhere
    elif lifestyle_preference in area_tags:
        lifestyle_score = 25
    else:
        lifestyle_score = 8  # Mismatch, but still liveable

    # 4. FOOD SCORE (15 pts)
    area_food = area.get("food_options", [])
    if food_preference == "Both" and "Both" in area_food:
        food_score = 15
    elif food_preference in area_food or "Both" in area_food:
        food_score = 12
    else:
        food_score = 5

    total = round(commute_score + budget_score + lifestyle_score + food_score, 1)
    match_pct = min(100, int(total))

    return ScoreBreakdown(
        commute=round(commute_score, 1),
        budget=round(budget_score, 1),
        lifestyle=round(lifestyle_score, 1),
        food=round(food_score, 1),
        total=total,
        match_pct=match_pct,
    )


def _make_recommendation(scores: ScoreBreakdown, area: dict, commute_mins: int, available_rent: float) -> str:
    """Generate a human-readable one-line recommendation."""
    rent_min = area["rent_range"]["min"]
    if scores.commute >= 25 and scores.budget >= 25:
        return f"Excellent all-around fit — short {commute_mins}-min commute, comfortably within budget."
    elif scores.commute >= 25:
        return f"Great commute ({commute_mins} min) but rent starts at ₹{rent_min:,}; plan your budget carefully."
    elif scores.budget >= 25:
        affordable_pct = int((available_rent / rent_min) * 100)
        return f"Very affordable — your budget covers {min(affordable_pct, 150)}% of the minimum rent here."
    elif scores.lifestyle == 25:
        return f"Perfect lifestyle match for '{area['lifestyle_tags'][0]}' living."
    else:
        return f"Decent option with {commute_mins}-min commute; lifestyle may need some adjustment."


def _assign_badge(ranked_areas: list[dict]) -> None:
    """Assign special badges to the top 3 areas for different categories."""
    if ranked_areas:
        ranked_areas[0]["badge"] = "🏆 Best Match"
    # Find closest commute
    min_commute_area = min(ranked_areas, key=lambda a: a["commute_minutes"])
    if min_commute_area.get("badge") is None:
        min_commute_area["badge"] = "⚡ Closest Commute"
    # Find most affordable
    most_affordable = min(ranked_areas, key=lambda a: a["rent_range_min"])
    if most_affordable.get("badge") is None:
        most_affordable["badge"] = "💰 Budget Pick"


# ─── Route ────────────────────────────────────────────────────────────────────

@router.post("/area-match", response_model=AreaMatchResponse)
async def match_areas(req: AreaMatchRequest):
    """
    Rank all Pune areas based on the user's profile.
    Accepts either a profile_id (to load a saved profile) or inline profile fields.
    """

    # ── Resolve profile ──
    if req.profile_id:
        if not os.path.exists(SESSION_FILE):
            raise HTTPException(status_code=404, detail="No session profiles found.")
        with open(SESSION_FILE) as f:
            sessions = json.load(f)
        if req.profile_id not in sessions:
            raise HTTPException(status_code=404, detail=f"Profile '{req.profile_id}' not found.")
        p = sessions[req.profile_id]
        job_location = p["job_location"]
        available_rent = p["available_rent_budget"]
        commute_tolerance = p["commute_tolerance"]
        lifestyle_preference = p["lifestyle_preference"]
        food_preference = p["food_preference"]
    else:
        # Validate inline fields
        required = [req.job_location, req.commute_tolerance, req.lifestyle_preference, req.food_preference, req.monthly_salary]
        if any(v is None for v in required):
            raise HTTPException(
                status_code=422,
                detail="Provide either a profile_id or all profile fields (job_location, commute_tolerance, lifestyle_preference, food_preference, monthly_salary).",
            )
        job_location = req.job_location
        available_rent = (
            req.monthly_salary
            - (req.monthly_emi or 0)
            - (req.monthly_savings_goal or 0)
            - (req.outside_spending_budget or 0)
        )
        commute_tolerance = req.commute_tolerance
        lifestyle_preference = req.lifestyle_preference
        food_preference = req.food_preference

    if available_rent <= 0:
        raise HTTPException(status_code=422, detail="Available rent budget must be positive.")

    # ── Load areas ──
    areas_file = os.path.join(DATA_DIR, "areas.json")
    with open(areas_file) as f:
        areas_data: list[dict] = json.load(f)

    # ── Score & build results ──
    results: list[dict] = []
    for area in areas_data:
        scores = _score_area(
            area, job_location, available_rent,
            commute_tolerance, lifestyle_preference, food_preference,
        )
        commute_mins = area["commute_times"].get(job_location, 60)
        recommendation = _make_recommendation(scores, area, commute_mins, available_rent)
        results.append({
            "id": area["id"],
            "name": area["name"],
            "description": area["description"],
            "commute_minutes": commute_mins,
            "rent_range_min": area["rent_range"]["min"],
            "rent_range_max": area["rent_range"]["max"],
            "highlights": area["highlights"],
            "safety_score": area["safety_score"],
            "connectivity": area["connectivity"],
            "lifestyle_tags": area["lifestyle_tags"],
            "food_options": area["food_options"],
            "scores": scores,
            "recommendation": recommendation,
            "badge": None,
        })

    # ── Sort by total score descending ──
    results.sort(key=lambda a: a["scores"].total, reverse=True)
    _assign_badge(results)

    top_pick_id = results[0]["id"] if results else ""

    return AreaMatchResponse(
        status="success",
        job_location=job_location,
        available_rent_budget=round(available_rent, 2),
        areas=[AreaResult(**r) for r in results],
        top_pick_id=top_pick_id,
    )
