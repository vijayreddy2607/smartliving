from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.profile import router as profile_router
from routes.area_recommendation import router as area_recommendation_router
from routes.accommodation import router as accommodation_router

app = FastAPI(
    title="Smart Living Ecosystem API",
    description=(
        "Backend API for the Smart Living Ecosystem platform. "
        "Helps people relocating to a new city find the right area, "
        "accommodation, and daily routine based on salary and lifestyle."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(profile_router, prefix="/api", tags=["User Profile"])
app.include_router(area_recommendation_router, prefix="/api", tags=["Area Recommendation"])
app.include_router(accommodation_router, prefix="/api", tags=["Accommodation"])

# ─── Health check ─────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "ok",
        "service": "Smart Living Ecosystem API",
        "version": "1.0.0",
    }
