from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal, Optional
import json, os

router = APIRouter()

BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
DATA_DIR  = os.path.join(BASE_DIR, "..", "data")
ACC_FILE  = os.path.join(DATA_DIR, "accommodations.json")
SESSION_FILE = os.path.join(DATA_DIR, "session_profiles.json")

# ─── Models ───────────────────────────────────────────────────────────────────

class AccommodationRequest(BaseModel):
    profile_id: Optional[str] = Field(None, description="Use a saved profile by ID")
    # Inline fields
    area_id: Optional[str] = Field(None, description="e.g. A005 — filter by area")
    available_rent_budget: Optional[float] = Field(None, gt=0)
    food_preference: Optional[Literal["Veg Only", "Non-Veg", "Both"]] = None


class AccommodationResult(BaseModel):
    id: str
    name: str
    area_name: str
    type: str
    rent: int
    deposit_months: int
    furnishing: str
    food_included: bool
    food_type: str
    amenities: list[str]
    gender: str
    rating: float
    reviews_count: int
    contact: str
    available: bool
    distance_to_center_km: float
    description: str
    highlights: list[str]
    compatibility_score: int
    score_breakdown: dict[str, float]
    badge: Optional[str]
    affordable: bool           # rent <= budget
    monthly_savings: int       # budget - rent  (how much left after paying rent)


class AccommodationResponse(BaseModel):
    status: str
    area_id: Optional[str]
    area_name: Optional[str]
    available_rent_budget: float
    food_preference: str
    total_found: int
    accommodations: list[AccommodationResult]


# ─── Scoring ──────────────────────────────────────────────────────────────────

def _score_accommodation(
    acc: dict,
    rent_budget: float,
    food_preference: str,
) -> tuple[int, dict[str, float]]:
    """
    Score 0–100 across four dimensions:
      40 pts  Budget fit
      25 pts  Food match
      20 pts  Furnishing quality
      15 pts  Rating
    """

    # 1. Budget fit (40 pts)
    rent = acc["rent"]
    if rent <= rent_budget:
        # Head-room bonus: the more budget they have spare, the higher the score
        spare_ratio = (rent_budget - rent) / max(rent_budget, 1)
        budget_score = 30 + spare_ratio * 10
    else:
        over_ratio = (rent - rent_budget) / max(rent_budget, 1)
        budget_score = max(0, 20 - over_ratio * 20)

    # 2. Food match (25 pts)
    acc_food = acc["food_type"]
    food_included = acc["food_included"]
    if not food_included:
        # No food — neutral; user has to cook/eat out
        food_score = 12.0
    elif food_preference == "Both" and acc_food == "Both":
        food_score = 25.0
    elif food_preference == acc_food:
        food_score = 25.0
    elif food_preference == "Both" and acc_food in ("Veg Only", "Non-Veg"):
        food_score = 18.0  # partial — only one type offered
    elif food_preference == "Veg Only" and acc_food == "Both":
        food_score = 22.0  # veg available, just not exclusive
    else:
        food_score = 8.0   # mismatch

    # 3. Furnishing (20 pts)
    furnishing_map = {"Fully Furnished": 20, "Semi Furnished": 13, "Unfurnished": 6}
    furnishing_score = float(furnishing_map.get(acc["furnishing"], 10))

    # 4. Rating (15 pts)
    rating_score = round((acc["rating"] / 5.0) * 15, 1)

    total = min(100, round(budget_score + food_score + furnishing_score + rating_score))
    breakdown = {
        "budget_fit": round(budget_score, 1),
        "food_match": round(food_score, 1),
        "furnishing": furnishing_score,
        "rating": rating_score,
    }
    return total, breakdown


def _assign_badges(results: list[dict]) -> None:
    """Mark the top scorer, cheapest, and highest rated."""
    if not results:
        return
    results[0]["badge"] = "Best Pick 🏆"

    cheapest = min(results[1:] or results, key=lambda a: a["rent"])
    if cheapest.get("badge") is None:
        cheapest["badge"] = "Lowest Rent 💰"

    top_rated = max(results, key=lambda a: a["rating"])
    if top_rated.get("badge") is None:
        top_rated["badge"] = "Top Rated ⭐"


# ─── Route ────────────────────────────────────────────────────────────────────

@router.post("/recommend-accommodations", response_model=AccommodationResponse)
async def recommend_accommodations(req: AccommodationRequest):
    """
    Return accommodation options filtered by area and scored by budget/food/furnishing/rating.
    Accepts a saved profile_id OR inline fields.
    """

    # ── Resolve profile ──
    if req.profile_id:
        if not os.path.exists(SESSION_FILE):
            raise HTTPException(status_code=404, detail="No saved profiles found.")
        with open(SESSION_FILE) as f:
            sessions: dict = json.load(f)
        if req.profile_id not in sessions:
            raise HTTPException(status_code=404, detail=f"Profile '{req.profile_id}' not found.")
        p = sessions[req.profile_id]
        rent_budget    = float(p["available_rent_budget"])
        food_pref      = p["food_preference"]
    else:
        if req.available_rent_budget is None or req.food_preference is None:
            raise HTTPException(
                status_code=422,
                detail="Provide profile_id or (available_rent_budget + food_preference).",
            )
        rent_budget = req.available_rent_budget
        food_pref   = req.food_preference

    # ── Load accommodations ──
    with open(ACC_FILE) as f:
        all_acc: list[dict] = json.load(f)

    # ── Filter by area (optional) ──
    area_id   = req.area_id
    area_name = None
    if area_id:
        filtered = [a for a in all_acc if a["area_id"] == area_id]
        if filtered:
            area_name = filtered[0]["area_name"]
    else:
        filtered = all_acc

    # ── Filter out unavailable ──
    filtered = [a for a in filtered if a.get("available", True)]

    if not filtered:
        raise HTTPException(
            status_code=404,
            detail=f"No available accommodations found for area_id='{area_id}'.",
        )

    # ── Score every listing ──
    scored: list[dict] = []
    for acc in filtered:
        score, breakdown = _score_accommodation(acc, rent_budget, food_pref)
        affordable = acc["rent"] <= rent_budget
        monthly_savings = max(0, int(rent_budget - acc["rent"]))
        scored.append({
            **acc,
            "compatibility_score": score,
            "score_breakdown": breakdown,
            "badge": None,
            "affordable": affordable,
            "monthly_savings": monthly_savings,
        })

    # ── Sort: affordable first, then by score ──
    scored.sort(key=lambda a: (not a["affordable"], -a["compatibility_score"]))
    _assign_badges(scored)

    return AccommodationResponse(
        status="success",
        area_id=area_id,
        area_name=area_name,
        available_rent_budget=round(rent_budget, 2),
        food_preference=food_pref,
        total_found=len(scored),
        accommodations=[AccommodationResult(**a) for a in scored],
    )
