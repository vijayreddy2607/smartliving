from pydantic import BaseModel, Field
from typing import Literal
from fastapi import APIRouter, HTTPException
import json
import os
from datetime import datetime

router = APIRouter()

# ─── Path helpers ────────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "..", "data")
SESSION_FILE = os.path.join(DATA_DIR, "session_profiles.json")

# ─── Request / Response models ────────────────────────────────────────────────

class UserProfile(BaseModel):
    full_name: str = Field(..., min_length=2, description="User's full name")
    job_location: Literal[
        "Kharadi", "Viman Nagar", "Hadapsar", "Hinjewadi", "Baner"
    ] = Field(..., description="Primary job location")
    monthly_salary: float = Field(..., gt=0, description="Monthly gross salary (INR)")
    monthly_emi: float = Field(0.0, ge=0, description="Monthly EMI obligations (INR)")
    monthly_savings_goal: float = Field(0.0, ge=0, description="Target monthly savings (INR)")
    outside_spending_budget: float = Field(0.0, ge=0, description="Dining/entertainment/misc budget (INR)")
    commute_tolerance: Literal[
        "Under 15 min", "15-30 min", "30-45 min", "45+ min"
    ] = Field(..., description="Acceptable daily commute duration")
    lifestyle_preference: Literal[
        "Quiet & Peaceful", "Social & Active", "Flexible"
    ] = Field(..., description="Preferred neighbourhood vibe")
    food_preference: Literal[
        "Veg Only", "Non-Veg", "Both"
    ] = Field(..., description="Dietary preference")


class ProfileResponse(BaseModel):
    status: str
    available_rent_budget: float
    message: str
    profile_id: str


# ─── Helper ───────────────────────────────────────────────────────────────────

def _load_sessions() -> dict:
    if os.path.exists(SESSION_FILE):
        with open(SESSION_FILE, "r") as f:
            return json.load(f)
    return {}


def _save_sessions(sessions: dict) -> None:
    with open(SESSION_FILE, "w") as f:
        json.dump(sessions, f, indent=2)


# ─── Routes ───────────────────────────────────────────────────────────────────

@router.post("/profile", response_model=ProfileResponse)
async def create_profile(profile: UserProfile):
    """
    Receive user profile, calculate available rent budget,
    persist it to a local JSON session store, and return the result.
    """
    # Budget calculation
    available_rent_budget = (
        profile.monthly_salary
        - profile.monthly_emi
        - profile.monthly_savings_goal
        - profile.outside_spending_budget
    )

    if available_rent_budget <= 0:
        raise HTTPException(
            status_code=422,
            detail=(
                "Your salary does not cover EMI + savings + outside spending. "
                "Please review your inputs."
            ),
        )

    # Persist to session store
    sessions = _load_sessions()
    profile_id = f"profile_{datetime.now().strftime('%Y%m%d%H%M%S%f')}"
    sessions[profile_id] = {
        **profile.model_dump(),
        "available_rent_budget": available_rent_budget,
        "created_at": datetime.now().isoformat(),
    }
    _save_sessions(sessions)

    return ProfileResponse(
        status="success",
        available_rent_budget=round(available_rent_budget, 2),
        message=(
            f"Welcome, {profile.full_name}! "
            f"Your available rent budget is ₹{available_rent_budget:,.0f}/month."
        ),
        profile_id=profile_id,
    )


@router.get("/profile/{profile_id}")
async def get_profile(profile_id: str):
    """Retrieve a previously saved profile by its ID."""
    sessions = _load_sessions()
    if profile_id not in sessions:
        raise HTTPException(status_code=404, detail="Profile not found.")
    return sessions[profile_id]
