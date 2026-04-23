import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle, ArrowLeft, User, Loader2 } from "lucide-react";
import { ProfileForm, type ProfileFormData } from "@/components/ProfileForm";
import { ProgressBar } from "@/components/ProgressBar";
import type { StepIndex } from "@/components/ProgressBar";

// ─── Types ────────────────────────────────────────────────────────────────────

interface BudgetResult {
  available_rent_budget: number;
  status: string;
  message: string;
  profile_id: string;
}

// ─── Success Panel ────────────────────────────────────────────────────────────

function SuccessPanel({
  profile,
  budget,
  navigating,
}: {
  profile: ProfileFormData;
  budget: BudgetResult;
  navigating: boolean;
}) {
  return (
    <div className="animate-fade-up space-y-6">
      {/* Header card */}
      <div className="rounded-2xl bg-gradient-primary p-6 text-primary-foreground shadow-glow text-center">
        <CheckCircle size={40} className="mx-auto mb-3 opacity-90" />
        <h2 className="text-2xl font-bold font-display mb-1">Profile Saved! 🎉</h2>
        <p className="text-primary-foreground/80 text-sm">{budget.message}</p>
      </div>

      {/* Budget highlight */}
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary/70 mb-1">
          Your Available Rent Budget
        </p>
        <p className="text-4xl font-bold font-display text-primary">
          ₹{budget.available_rent_budget.toLocaleString("en-IN")}
          <span className="text-base font-medium text-muted-foreground ml-1">/ month</span>
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          Salary ₹{Number(profile.monthly_salary).toLocaleString("en-IN")} − EMI ₹
          {Number(profile.monthly_emi || 0).toLocaleString("en-IN")} − Savings ₹
          {Number(profile.monthly_savings_goal || 0).toLocaleString("en-IN")} − Spending ₹
          {Number(profile.outside_spending_budget || 0).toLocaleString("en-IN")}
        </p>
      </div>

      {/* Profile summary */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-card space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-primary/70">
          Your Profile Summary
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Name", value: profile.full_name },
            { label: "Work Location", value: profile.job_location },
            { label: "Commute Tolerance", value: profile.commute_tolerance },
            { label: "Lifestyle", value: profile.lifestyle_preference },
            { label: "Food Preference", value: profile.food_preference },
            { label: "Profile ID", value: budget.profile_id.replace("profile_", "#") },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-xl bg-secondary/60 px-3 py-2">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                {label}
              </p>
              <p className="text-sm font-semibold text-foreground truncate">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Auto-navigating indicator */}
      <div className="rounded-2xl border border-border bg-gradient-card p-5 shadow-card text-center">
        {navigating ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={22} className="animate-spin text-primary" />
            <p className="text-sm font-medium text-foreground">Analysing best areas for you…</p>
            <p className="text-xs text-muted-foreground">Finding top matches across 8 Pune areas</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-3">
              Next up: we'll match you with the best areas based on your budget and preferences.
            </p>
            <Link
              to="/area-recommendation"
              id="next-step-btn"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl
                text-sm font-semibold text-primary-foreground
                bg-gradient-primary shadow-glow hover:opacity-90 transition-opacity"
            >
              Step 2: See My Area Matches →
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Page Component ───────────────────────────────────────────────────────────

export function UserProfile() {
  const navigate = useNavigate();
  const [savedProfile, setSavedProfile] = useState<ProfileFormData | null>(null);
  const [budgetResult, setBudgetResult] = useState<BudgetResult | null>(null);
  const [navigating, setNavigating] = useState(false);

  async function handleSuccess(profile: ProfileFormData, budget: BudgetResult) {
    // 1. Save profile info to localStorage for downstream pages
    localStorage.setItem(
      "sle_profile",
      JSON.stringify({ ...profile, profile_id: budget.profile_id })
    );
    // Clear stale area data from any previous run
    localStorage.removeItem("sle_area_recommendations");

    setSavedProfile(profile);
    setBudgetResult(budget);
    window.scrollTo({ top: 0, behavior: "smooth" });

    // 2. Pre-fetch area recommendations in the background
    setNavigating(true);
    try {
      const res = await fetch("http://localhost:8000/api/recommend-areas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile_id: budget.profile_id }),
      });
      if (res.ok) {
        const data = await res.json();
        // Cache for the AreaRecommendation page to pick up instantly
        localStorage.setItem("sle_area_recommendations", JSON.stringify(data));
      }
    } catch {
      // Silent — AreaRecommendation page will retry on mount
    } finally {
      setNavigating(false);
      // Auto-navigate after a short pause so user sees the success panel
      setTimeout(() => navigate({ to: "/area-recommendation" }), 1200);
    }
  }

  const isSuccess = savedProfile !== null && budgetResult !== null;

  return (
    <div className="min-h-screen bg-gradient-soft">
      {/* ── Top nav ── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border shadow-soft">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
          <span className="font-display font-bold text-primary text-base tracking-tight hidden sm:block">
            Smart Living Ecosystem
          </span>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <User size={14} />
            Profile Setup
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Progress */}
        <div className="mb-8">
          <ProgressBar currentStep={(isSuccess ? 2 : 1) as StepIndex} />
        </div>

        {/* Page heading */}
        {!isSuccess && (
          <div className="mb-8 animate-fade-up text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold font-display text-foreground mb-2">
              Tell Us About <span className="text-primary">Yourself</span>
            </h1>
            <p className="text-muted-foreground text-base">
              Fill in your details below so we can personalise your Smart Living plan — the right
              area, accommodation, and routine for you.
            </p>
          </div>
        )}

        {/* Content */}
        <div className="max-w-2xl mx-auto">
          {isSuccess ? (
            <SuccessPanel
              profile={savedProfile!}
              budget={budgetResult!}
              navigating={navigating}
            />
          ) : (
            <div className="animate-fade-up">
              <ProfileForm onSuccess={handleSuccess} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
