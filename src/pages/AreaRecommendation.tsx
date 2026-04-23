import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  IndianRupee,
  MapPin,
  Shield,
  Star,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Utensils,
  Zap,
  RefreshCw,
} from "lucide-react";
import { ProgressBar } from "@/components/ProgressBar";
import type { StepIndex } from "@/components/ProgressBar";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ScoreBreakdown {
  rent_fit: number;
  commute: number;
  lifestyle: number;
  safety: number;
  rating: number;
}

interface AreaRecommendation {
  area_id: string;
  name: string;
  compatibility_score: number;
  why_recommended: string;
  avg_rent: number;
  commute_time: number;
  lifestyle_tags: string[];
  safety_score: number;
  overall_rating: number;
  amenities: string[];
  highlights: string[];
  badge: string | null;
  score_breakdown: ScoreBreakdown;
}

interface RecommendResponse {
  status: string;
  job_location: string;
  available_rent_budget: number;
  recommended_areas: AreaRecommendation[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function scoreColor(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-primary";
  if (score >= 40) return "bg-amber-400";
  return "bg-rose-400";
}

function scoreTextColor(score: number): string {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-primary";
  if (score >= 40) return "text-amber-600";
  return "text-rose-500";
}

function scoreBgRing(score: number): string {
  if (score >= 80) return "ring-emerald-200 bg-emerald-50";
  if (score >= 60) return "ring-primary/20 bg-primary/5";
  if (score >= 40) return "ring-amber-200 bg-amber-50";
  return "ring-rose-200 bg-rose-50";
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function ScoreBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-16 text-muted-foreground shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-primary transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-6 text-right font-semibold text-foreground">{value}</span>
    </div>
  );
}

function AmenityChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-xs font-medium text-foreground capitalize">
      {label}
    </span>
  );
}

function AreaCard({
  area,
  rank,
  isTop,
}: {
  area: AreaRecommendation;
  rank: number;
  isTop: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article
      id={`area-card-${area.area_id}`}
      className={`relative rounded-2xl border bg-white shadow-card transition-all duration-300 overflow-hidden
        ${isTop ? "border-primary/30 ring-2 ring-primary/15" : "border-border hover:border-primary/20 hover:shadow-soft"}`}
    >
      {/* ── Top banner (best match) ── */}
      {isTop && (
        <div className="bg-gradient-primary px-5 py-2.5 flex items-center justify-between">
          <span className="text-primary-foreground text-xs font-bold uppercase tracking-widest">
            Top Recommendation
          </span>
          <CheckCircle2 size={16} className="text-primary-foreground/80" />
        </div>
      )}

      <div className="p-5 sm:p-6">
        {/* ── Header row ── */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-3">
            {/* Rank circle */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ring-2 ${scoreBgRing(area.compatibility_score)} ${scoreTextColor(area.compatibility_score)}`}
            >
              #{rank}
            </div>
            <div>
              <h2 className="text-lg font-bold font-display text-foreground leading-tight">
                {area.name}
              </h2>
              {area.badge && (
                <span className="inline-block mt-0.5 text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                  {area.badge}
                </span>
              )}
            </div>
          </div>

          {/* Compatibility score dial */}
          <div className="text-right shrink-0">
            <p className={`text-3xl font-bold font-display ${scoreTextColor(area.compatibility_score)}`}>
              {area.compatibility_score}
              <span className="text-base font-medium text-muted-foreground">%</span>
            </p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              match
            </p>
          </div>
        </div>

        {/* ── Compatibility progress bar ── */}
        <div className="mb-4">
          <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-out ${scoreColor(area.compatibility_score)}`}
              style={{ width: `${area.compatibility_score}%` }}
            />
          </div>
        </div>

        {/* ── Why recommended ── */}
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed bg-secondary/50 rounded-xl px-3 py-2.5">
          💡 {area.why_recommended}
        </p>

        {/* ── Key stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="rounded-xl bg-secondary/60 px-3 py-2.5 text-center">
            <Clock size={14} className="mx-auto mb-1 text-primary" />
            <p className="text-xs text-muted-foreground">Commute</p>
            <p className="text-sm font-bold text-foreground">{area.commute_time} min</p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3 py-2.5 text-center">
            <IndianRupee size={14} className="mx-auto mb-1 text-primary" />
            <p className="text-xs text-muted-foreground">From (PG)</p>
            <p className="text-sm font-bold text-foreground">₹{area.avg_rent.toLocaleString("en-IN")}</p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3 py-2.5 text-center">
            <Shield size={14} className="mx-auto mb-1 text-primary" />
            <p className="text-xs text-muted-foreground">Safety</p>
            <p className="text-sm font-bold text-foreground">{area.safety_score}/10</p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3 py-2.5 text-center">
            <Star size={14} className="mx-auto mb-1 text-primary" />
            <p className="text-xs text-muted-foreground">Rating</p>
            <p className="text-sm font-bold text-foreground">{area.overall_rating}/5</p>
          </div>
        </div>

        {/* ── Lifestyle tags ── */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {area.lifestyle_tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-xs font-medium text-primary"
            >
              <Zap size={10} />
              {tag}
            </span>
          ))}
        </div>

        {/* ── Score breakdown (expandable) ── */}
        <button
          onClick={() => setExpanded((p) => !p)}
          className="text-xs font-semibold text-primary/70 hover:text-primary transition-colors mb-3 flex items-center gap-1"
          id={`expand-${area.area_id}`}
        >
          {expanded ? "▲ Hide" : "▼ Show"} score breakdown
        </button>

        {expanded && (
          <div className="space-y-2 mb-4 animate-fade-up">
            <ScoreBar label="Rent Fit" value={area.score_breakdown.rent_fit} max={30} />
            <ScoreBar label="Commute" value={area.score_breakdown.commute} max={30} />
            <ScoreBar label="Lifestyle" value={area.score_breakdown.lifestyle} max={20} />
            <ScoreBar label="Safety" value={area.score_breakdown.safety} max={10} />
            <ScoreBar label="Rating" value={area.score_breakdown.rating} max={10} />

            {/* Amenities */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Amenities
              </p>
              <div className="flex flex-wrap gap-1.5">
                {area.amenities.map((a) => (
                  <AmenityChip key={a} label={a} />
                ))}
              </div>
            </div>

            {/* Highlights */}
            <div className="pt-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Highlights
              </p>
              <div className="flex flex-wrap gap-1.5">
                {area.highlights.map((h) => (
                  <span key={h} className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin size={10} className="text-primary/60" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── CTA ── */}
        <Link
          to="/accommodation"
          search={{ area_id: area.area_id }}
          id={`view-accommodation-${area.area_id}`}
          className="w-full py-3 rounded-xl text-sm font-semibold
            bg-gradient-primary text-primary-foreground
            flex items-center justify-center gap-2
            hover:opacity-90 active:scale-[0.99] transition-all shadow-soft"
        >
          View Accommodations in {area.name}
          <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}

// ─── Compare Table (collapsed on mobile) ─────────────────────────────────────

function CompareTable({ areas }: { areas: AreaRecommendation[] }) {
  return (
    <div className="rounded-2xl border border-border bg-white shadow-card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/40">
            <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Area</th>
            <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Match %</th>
            <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Commute</th>
            <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">PG Rent</th>
            <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Safety</th>
          </tr>
        </thead>
        <tbody>
          {areas.map((area, i) => (
            <tr key={area.area_id} className={`border-b last:border-0 ${i === 0 ? "bg-primary/4" : ""}`}>
              <td className="px-4 py-3 font-semibold text-foreground flex items-center gap-2">
                {area.badge && <span className="text-base">{area.badge.split(" ").pop()}</span>}
                {area.name}
              </td>
              <td className="px-4 py-3 text-center">
                <span className={`font-bold ${scoreTextColor(area.compatibility_score)}`}>
                  {area.compatibility_score}%
                </span>
              </td>
              <td className="px-4 py-3 text-center text-muted-foreground">{area.commute_time} min</td>
              <td className="px-4 py-3 text-center text-muted-foreground">₹{area.avg_rent.toLocaleString("en-IN")}</td>
              <td className="px-4 py-3 text-center text-muted-foreground">{area.safety_score}/10</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function AreaRecommendation() {
  const navigate = useNavigate();
  const [data, setData] = useState<RecommendResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Try localStorage first (written by UserProfile on submit)
    const cached = localStorage.getItem("sle_area_recommendations");
    if (cached) {
      try {
        setData(JSON.parse(cached));
        setLoading(false);
        return;
      } catch {
        // fall through to API
      }
    }

    // Fallback: use saved profile_id
    const profileRaw = localStorage.getItem("sle_profile");
    if (!profileRaw) {
      setError("No profile found. Please complete Step 1 first.");
      setLoading(false);
      return;
    }

    const profile = JSON.parse(profileRaw);
    fetch("http://localhost:8000/api/recommend-areas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile_id: profile.profile_id }),
    })
      .then((r) => {
        if (!r.ok) return r.json().then((e) => { throw new Error(e.detail ?? "Server error"); });
        return r.json();
      })
      .then((d: RecommendResponse) => {
        localStorage.setItem("sle_area_recommendations", JSON.stringify(d));
        setData(d);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleRetry = () => {
    localStorage.removeItem("sle_area_recommendations");
    navigate({ to: "/profile" });
  };

  // ── Loading state ──
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-soft flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-primary" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">Analysing areas for you…</p>
      </div>
    );
  }

  // ── Error state ──
  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-soft flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
          <AlertCircle size={24} className="text-destructive" />
        </div>
        <h2 className="text-lg font-bold font-display text-foreground">Something went wrong</h2>
        <p className="text-sm text-muted-foreground text-center max-w-xs">{error}</p>
        <button
          onClick={handleRetry}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-glow hover:opacity-90 transition-opacity"
        >
          <RefreshCw size={15} />
          Start from Profile
        </button>
      </div>
    );
  }

  const areas = data.recommended_areas;

  return (
    <div className="min-h-screen bg-gradient-soft">
      {/* ── Sticky nav ── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border shadow-soft">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/profile"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            Edit Profile
          </Link>
          <span className="font-display font-bold text-primary text-base tracking-tight hidden sm:block">
            Smart Living Ecosystem
          </span>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MapPin size={14} />
            Area Match
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Progress bar */}
        <div className="mb-8">
          <ProgressBar currentStep={2 as StepIndex} />
        </div>

        {/* Page heading */}
        <div className="mb-8 animate-fade-up">
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-foreground mb-2">
            Best Areas{" "}
            <span className="text-primary">For You</span>
          </h1>
          <p className="text-muted-foreground">
            Working at{" "}
            <span className="font-semibold text-foreground">{data.job_location}</span>{" "}
            · Rent budget{" "}
            <span className="font-semibold text-foreground">
              ₹{data.available_rent_budget.toLocaleString("en-IN")}/mo
            </span>
          </p>
        </div>

        {/* ── Context pills ── */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { icon: <MapPin size={12} />, label: `Work: ${data.job_location}` },
            { icon: <IndianRupee size={12} />, label: `Budget: ₹${data.available_rent_budget.toLocaleString("en-IN")}` },
            { icon: <Utensils size={12} />, label: "Top 3 of 8 areas scored" },
          ].map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-xs font-medium text-primary"
            >
              {item.icon}
              {item.label}
            </span>
          ))}
        </div>

        {/* ── Area cards ── */}
        <div className="space-y-5 mb-10">
          {areas.map((area, i) => (
            <AreaCard key={area.area_id} area={area} rank={i + 1} isTop={i === 0} />
          ))}
        </div>

        {/* ── Side-by-side comparison table ── */}
        <div className="mb-10">
          <h2 className="text-base font-bold font-display text-foreground mb-3">
            Quick Comparison
          </h2>
          <CompareTable areas={areas} />
        </div>

        {/* ── Next step CTA ── */}
        <div className="rounded-2xl border border-border bg-gradient-card p-6 shadow-card text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Happy with your top pick? Next we'll find you the best accommodation options within your budget.
          </p>
          <button
            id="next-accommodation-btn"
            disabled
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-sm
              text-primary-foreground bg-gradient-primary shadow-glow
              opacity-60 cursor-not-allowed flex items-center justify-center gap-2 mx-auto"
          >
            Step 3: Find Accommodation →
            <span className="text-xs opacity-70">(Coming Soon)</span>
          </button>
        </div>
      </main>
    </div>
  );
}
