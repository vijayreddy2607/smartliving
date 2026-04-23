import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  ArrowLeft,
  Phone,
  Star,
  IndianRupee,
  MapPin,
  Wifi,
  Utensils,
  Shield,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
} from "lucide-react";
import { ProgressBar } from "@/components/ProgressBar";
import type { StepIndex } from "@/components/ProgressBar";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ScoreBreakdown {
  budget_fit: number;
  food_match: number;
  furnishing: number;
  rating: number;
}

interface AccommodationResult {
  id: string;
  name: string;
  area_name: string;
  type: string;
  rent: number;
  deposit_months: number;
  furnishing: string;
  food_included: boolean;
  food_type: string;
  amenities: string[];
  gender: string;
  rating: number;
  reviews_count: number;
  contact: string;
  available: boolean;
  distance_to_center_km: number;
  description: string;
  highlights: string[];
  compatibility_score: number;
  score_breakdown: ScoreBreakdown;
  badge: string | null;
  affordable: boolean;
  monthly_savings: number;
}

interface AccommodationResponse {
  status: string;
  area_id: string | null;
  area_name: string | null;
  available_rent_budget: number;
  food_preference: string;
  total_found: number;
  accommodations: AccommodationResult[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const TYPE_COLORS: Record<string, string> = {
  PG: "bg-blue-100 text-blue-700",
  Studio: "bg-purple-100 text-purple-700",
  "1BHK": "bg-emerald-100 text-emerald-700",
  "2BHK": "bg-amber-100 text-amber-700",
  "Co-Living": "bg-rose-100 text-rose-700",
};

function scoreColor(s: number) {
  if (s >= 85) return "bg-emerald-500";
  if (s >= 70) return "bg-primary";
  if (s >= 50) return "bg-amber-400";
  return "bg-rose-400";
}
function scoreText(s: number) {
  if (s >= 85) return "text-emerald-600";
  if (s >= 70) return "text-primary";
  if (s >= 50) return "text-amber-600";
  return "text-rose-500";
}

function AmenityTag({ label }: { label: string }) {
  const icons: Record<string, React.ReactElement> = {
    WiFi: <Wifi size={10} />,
    Meals: <Utensils size={10} />,
    CCTV: <Shield size={10} />,
  };
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-[11px] font-medium text-foreground capitalize">
      {icons[label] ?? null}
      {label}
    </span>
  );
}

function StarRow({ rating, count }: { rating: number; count: number }) {
  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground">
      <Star size={12} className="fill-amber-400 text-amber-400" />
      <span className="font-semibold text-foreground">{rating}</span>
      <span>({count} reviews)</span>
    </span>
  );
}

// ─── Accommodation Card ───────────────────────────────────────────────────────

function AccCard({
  acc,
  rank,
  budget,
}: {
  acc: AccommodationResult;
  rank: number;
  budget: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const overBudget = !acc.affordable;

  return (
    <article
      id={`acc-card-${acc.id}`}
      className={`rounded-2xl border bg-white shadow-card overflow-hidden transition-all duration-300
        ${rank === 1 ? "border-primary/30 ring-2 ring-primary/15" : "border-border hover:border-primary/20 hover:shadow-soft"}
        ${overBudget ? "opacity-75" : ""}`}
    >
      {/* Top banner */}
      {rank === 1 && (
        <div className="bg-gradient-primary px-5 py-2 flex items-center justify-between">
          <span className="text-primary-foreground text-xs font-bold uppercase tracking-widest">
            Best Pick for You
          </span>
          <CheckCircle2 size={15} className="text-primary-foreground/80" />
        </div>
      )}
      {overBudget && (
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-1.5">
          <p className="text-xs text-amber-700 font-medium">⚠️ Slightly over your rent budget</p>
        </div>
      )}

      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center flex-wrap gap-2 mb-1">
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${TYPE_COLORS[acc.type] ?? "bg-secondary text-foreground"}`}
              >
                {acc.type}
              </span>
              {acc.badge && (
                <span className="text-[11px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  {acc.badge}
                </span>
              )}
              <span className="text-[11px] text-muted-foreground">
                #{rank} · {acc.area_name}
              </span>
            </div>
            <h2 className="text-base font-bold font-display text-foreground leading-tight">
              {acc.name}
            </h2>
            <StarRow rating={acc.rating} count={acc.reviews_count} />
          </div>

          {/* Score dial */}
          <div className="text-right shrink-0">
            <p className={`text-2xl font-bold font-display ${scoreText(acc.compatibility_score)}`}>
              {acc.compatibility_score}
              <span className="text-sm font-medium text-muted-foreground">%</span>
            </p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">match</p>
          </div>
        </div>

        {/* Compatibility bar */}
        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden mb-4">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${scoreColor(acc.compatibility_score)}`}
            style={{ width: `${acc.compatibility_score}%` }}
          />
        </div>

        {/* Key info grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
          <div className="rounded-xl bg-secondary/60 px-3 py-2 text-center">
            <IndianRupee size={13} className="mx-auto mb-0.5 text-primary" />
            <p className="text-[10px] text-muted-foreground">Monthly Rent</p>
            <p className={`text-sm font-bold ${overBudget ? "text-amber-600" : "text-foreground"}`}>
              ₹{acc.rent.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3 py-2 text-center">
            <IndianRupee size={13} className="mx-auto mb-0.5 text-emerald-500" />
            <p className="text-[10px] text-muted-foreground">Monthly Savings</p>
            <p className="text-sm font-bold text-emerald-600">
              {overBudget ? "–" : `₹${acc.monthly_savings.toLocaleString("en-IN")}`}
            </p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3 py-2 text-center">
            <MapPin size={13} className="mx-auto mb-0.5 text-primary" />
            <p className="text-[10px] text-muted-foreground">From Centre</p>
            <p className="text-sm font-bold text-foreground">{acc.distance_to_center_km} km</p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3 py-2 text-center">
            <Utensils size={13} className="mx-auto mb-0.5 text-primary" />
            <p className="text-[10px] text-muted-foreground">Food</p>
            <p className="text-sm font-bold text-foreground">
              {acc.food_included ? acc.food_type : "Self"}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{acc.description}</p>

        {/* Quick chips: furnishing, gender, deposit */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-secondary text-foreground">
            🛋 {acc.furnishing}
          </span>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-secondary text-foreground">
            👤 {acc.gender}
          </span>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-secondary text-foreground">
            🔑 {acc.deposit_months} month deposit
          </span>
        </div>

        {/* Amenities row */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {acc.amenities.slice(0, 5).map((a) => (
            <AmenityTag key={a} label={a} />
          ))}
          {acc.amenities.length > 5 && (
            <span className="text-[11px] text-muted-foreground px-2 py-0.5">
              +{acc.amenities.length - 5} more
            </span>
          )}
        </div>

        {/* Expandable breakdown */}
        <button
          onClick={() => setExpanded((p) => !p)}
          id={`expand-acc-${acc.id}`}
          className="flex items-center gap-1 text-xs font-semibold text-primary/70 hover:text-primary transition-colors mb-3"
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {expanded ? "Hide" : "Show"} score breakdown
        </button>

        {expanded && (
          <div className="space-y-2 mb-4 animate-fade-up bg-secondary/30 rounded-xl p-3">
            {[
              { label: "Budget Fit", val: acc.score_breakdown.budget_fit, max: 40 },
              { label: "Food Match", val: acc.score_breakdown.food_match, max: 25 },
              { label: "Furnishing", val: acc.score_breakdown.furnishing, max: 20 },
              { label: "Rating", val: acc.score_breakdown.rating, max: 15 },
            ].map(({ label, val, max }) => (
              <div key={label} className="flex items-center gap-2 text-xs">
                <span className="w-20 text-muted-foreground shrink-0">{label}</span>
                <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-primary"
                    style={{ width: `${(val / max) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right font-bold text-foreground">{val}/{max}</span>
              </div>
            ))}
            {/* Highlights */}
            <div className="pt-1 flex flex-wrap gap-1.5">
              {acc.highlights.map((h) => (
                <span key={h} className="text-[11px] text-primary/80 flex items-center gap-1">
                  ✦ {h}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <a
          href={`tel:${acc.contact}`}
          id={`contact-${acc.id}`}
          className="w-full py-3 rounded-xl text-sm font-semibold
            flex items-center justify-center gap-2
            bg-gradient-primary text-primary-foreground shadow-soft
            hover:opacity-90 active:scale-[0.99] transition-all"
        >
          <Phone size={15} />
          Contact: {acc.contact}
        </a>
      </div>
    </article>
  );
}

// ─── Filter bar ───────────────────────────────────────────────────────────────

type FilterType = "All" | "PG" | "Studio" | "1BHK" | "2BHK" | "Co-Living";

function FilterBar({
  active,
  onChange,
  counts,
}: {
  active: FilterType;
  onChange: (f: FilterType) => void;
  counts: Record<string, number>;
}) {
  const filters: FilterType[] = ["All", "PG", "Co-Living", "Studio", "1BHK", "2BHK"];
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 mb-6">
      <SlidersHorizontal size={14} className="text-muted-foreground shrink-0" />
      {filters.map((f) => {
        const cnt = f === "All" ? Object.values(counts).reduce((a, b) => a + b, 0) : (counts[f] ?? 0);
        if (cnt === 0 && f !== "All") return null;
        return (
          <button
            key={f}
            onClick={() => onChange(f)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all
              ${active === f
                ? "bg-primary text-primary-foreground shadow-soft"
                : "bg-secondary text-foreground hover:bg-primary/10"
              }`}
          >
            {f} {cnt > 0 && <span className="opacity-60">({cnt})</span>}
          </button>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function Accommodation() {
  const navigate   = useNavigate();
  // Grab ?area_id= from the URL (passed from AreaRecommendation cards)
  const search     = useSearch({ from: "/accommodation" }) as { area_id?: string };
  const areaIdFromUrl = search?.area_id ?? null;

  const [data,    setData]    = useState<AccommodationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [filter,  setFilter]  = useState<FilterType>("All");

  useEffect(() => {
    const profileRaw = localStorage.getItem("sle_profile");
    if (!profileRaw) {
      setError("No profile found. Please complete Step 1 first.");
      setLoading(false);
      return;
    }
    const profile = JSON.parse(profileRaw);

    // Did AreaRecommendation pass an area_id? Prefer that; else use top pick from cache.
    let areaId: string | null = areaIdFromUrl;
    if (!areaId) {
      const recRaw = localStorage.getItem("sle_area_recommendations");
      if (recRaw) {
        const rec = JSON.parse(recRaw);
        areaId = rec.recommended_areas?.[0]?.area_id ?? null;
      }
    }

    const body: Record<string, unknown> = { profile_id: profile.profile_id };
    if (areaId) body.area_id = areaId;

    fetch("http://localhost:8000/api/recommend-accommodations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
      .then((r) => {
        if (!r.ok) return r.json().then((e: { detail?: string }) => { throw new Error(e.detail ?? `Server error ${r.status}`); });
        return r.json();
      })
      .then((d: AccommodationResponse) => {
        localStorage.setItem("sle_accommodations", JSON.stringify(d));
        setData(d);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [areaIdFromUrl]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-soft flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-primary" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">Finding accommodation options…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-soft flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
          <AlertCircle size={24} className="text-destructive" />
        </div>
        <h2 className="text-lg font-bold font-display text-foreground">Something went wrong</h2>
        <p className="text-sm text-muted-foreground text-center max-w-xs">{error}</p>
        <button
          onClick={() => navigate({ to: "/profile" })}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-glow"
        >
          <RefreshCw size={15} />
          Start from Profile
        </button>
      </div>
    );
  }

  // Apply type filter
  const filtered =
    filter === "All"
      ? data.accommodations
      : data.accommodations.filter((a) => a.type === filter);

  // Build type counts
  const counts: Record<string, number> = {};
  data.accommodations.forEach((a) => {
    counts[a.type] = (counts[a.type] ?? 0) + 1;
  });

  return (
    <div className="min-h-screen bg-gradient-soft">
      {/* Sticky nav */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border shadow-soft">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/area-recommendation"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Areas
          </Link>
          <span className="font-display font-bold text-primary text-base tracking-tight hidden sm:block">
            Smart Living Ecosystem
          </span>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MapPin size={14} />
            Accommodation
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Progress */}
        <div className="mb-8">
          <ProgressBar currentStep={3 as StepIndex} />
        </div>

        {/* Heading */}
        <div className="mb-6 animate-fade-up">
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-foreground mb-2">
            Accommodation{" "}
            <span className="text-primary">
              {data.area_name ? `in ${data.area_name}` : "Options"}
            </span>
          </h1>
          <p className="text-muted-foreground">
            Budget{" "}
            <span className="font-semibold text-foreground">
              ₹{data.available_rent_budget.toLocaleString("en-IN")}/mo
            </span>{" "}
            · Food preference{" "}
            <span className="font-semibold text-foreground">{data.food_preference}</span>{" "}
            · {data.total_found} options found
          </p>
        </div>

        {/* Context pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {data.area_name && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-xs font-medium text-primary">
              <MapPin size={11} /> {data.area_name}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-xs font-medium text-primary">
            <IndianRupee size={11} /> Budget: ₹{data.available_rent_budget.toLocaleString("en-IN")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-xs font-medium text-primary">
            <Utensils size={11} /> {data.food_preference}
          </span>
        </div>

        {/* Filter bar */}
        <FilterBar active={filter} onChange={setFilter} counts={counts} />

        {/* Cards */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg font-semibold mb-1">No {filter} listings found</p>
            <p className="text-sm">Try a different type filter above.</p>
          </div>
        ) : (
          <div className="space-y-5 mb-10">
            {filtered.map((acc, i) => (
              <AccCard key={acc.id} acc={acc} rank={i + 1} budget={data.available_rent_budget} />
            ))}
          </div>
        )}

        {/* Next step */}
        <div className="rounded-2xl border border-border bg-gradient-card p-6 shadow-card text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Found your accommodation? Next we'll help you plan your daily routine and spending.
          </p>
          <button
            id="next-routine-btn"
            disabled
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-sm
              text-primary-foreground bg-gradient-primary shadow-glow
              opacity-60 cursor-not-allowed flex items-center justify-center gap-2 mx-auto"
          >
            Step 4: Plan Daily Routine →
            <span className="text-xs opacity-70">(Coming Soon)</span>
          </button>
        </div>
      </main>
    </div>
  );
}
