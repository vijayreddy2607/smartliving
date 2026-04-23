import { useState } from "react";
import { CheckCircle, AlertCircle, Loader2, IndianRupee, MapPin, Clock, Heart, Utensils } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProfileFormData {
  full_name: string;
  job_location: string;
  monthly_salary: number | "";
  monthly_emi: number | "";
  monthly_savings_goal: number | "";
  outside_spending_budget: number | "";
  commute_tolerance: string;
  lifestyle_preference: string;
  food_preference: string;
}

interface BudgetResult {
  available_rent_budget: number;
  status: string;
  message: string;
  profile_id: string;
}

interface ProfileFormProps {
  onSuccess: (profile: ProfileFormData, budget: BudgetResult) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const JOB_LOCATIONS = ["Kharadi", "Viman Nagar", "Hadapsar", "Hinjewadi", "Baner"];
const COMMUTE_OPTIONS = ["Under 15 min", "15-30 min", "30-45 min", "45+ min"];
const LIFESTYLE_OPTIONS = ["Quiet & Peaceful", "Social & Active", "Flexible"];
const FOOD_OPTIONS = ["Veg Only", "Non-Veg", "Both"];

const INITIAL_FORM: ProfileFormData = {
  full_name: "",
  job_location: "",
  monthly_salary: "",
  monthly_emi: "",
  monthly_savings_goal: "",
  outside_spending_budget: "",
  commute_tolerance: "",
  lifestyle_preference: "",
  food_preference: "",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const toNum = (v: number | "") => (v === "" ? 0 : Number(v));

function calcBudget(form: ProfileFormData): number {
  return (
    toNum(form.monthly_salary) -
    toNum(form.monthly_emi) -
    toNum(form.monthly_savings_goal) -
    toNum(form.outside_spending_budget)
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function FieldLabel({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1.5">
      <span className="text-primary">{icon}</span>
      {children}
    </label>
  );
}

function TextInput({
  id,
  value,
  onChange,
  placeholder,
  error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
}) {
  return (
    <div>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 rounded-xl border text-sm bg-white transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary
          placeholder:text-muted-foreground
          ${error ? "border-destructive" : "border-border hover:border-primary/50"}`}
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function NumberInput({
  id,
  value,
  onChange,
  placeholder,
  error,
}: {
  id: string;
  value: number | "";
  onChange: (v: number | "") => void;
  placeholder?: string;
  error?: string;
}) {
  return (
    <div>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <IndianRupee size={14} />
        </span>
        <input
          id={id}
          type="number"
          value={value}
          onChange={(e) =>
            onChange(e.target.value === "" ? "" : parseFloat(e.target.value))
          }
          placeholder={placeholder}
          min={0}
          className={`w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm bg-white transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary
            placeholder:text-muted-foreground
            ${error ? "border-destructive" : "border-border hover:border-primary/50"}`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function SelectInput({
  id,
  value,
  onChange,
  options,
  placeholder,
  error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  error?: string;
}) {
  return (
    <div>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-4 py-2.5 rounded-xl border text-sm bg-white transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary
          ${!value ? "text-muted-foreground" : "text-foreground"}
          ${error ? "border-destructive" : "border-border hover:border-primary/50"}`}
      >
        <option value="">{placeholder ?? "Select an option"}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ProfileForm({ onSuccess }: ProfileFormProps) {
  const [form, setForm] = useState<ProfileFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const liveRentBudget = calcBudget(form);

  // Field updater
  const set = <K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  // Validation
  function validate(): boolean {
    const errs: Partial<Record<keyof ProfileFormData, string>> = {};
    if (!form.full_name.trim()) errs.full_name = "Full name is required.";
    if (!form.job_location) errs.job_location = "Please select a job location.";
    if (form.monthly_salary === "" || toNum(form.monthly_salary) <= 0)
      errs.monthly_salary = "Please enter a valid salary.";
    if (form.monthly_emi !== "" && toNum(form.monthly_emi) < 0)
      errs.monthly_emi = "EMI cannot be negative.";
    if (form.monthly_savings_goal !== "" && toNum(form.monthly_savings_goal) < 0)
      errs.monthly_savings_goal = "Savings goal cannot be negative.";
    if (form.outside_spending_budget !== "" && toNum(form.outside_spending_budget) < 0)
      errs.outside_spending_budget = "Spending budget cannot be negative.";
    if (!form.commute_tolerance) errs.commute_tolerance = "Please select commute tolerance.";
    if (!form.lifestyle_preference) errs.lifestyle_preference = "Please select a lifestyle preference.";
    if (!form.food_preference) errs.food_preference = "Please select food preference.";
    if (liveRentBudget <= 0 && form.monthly_salary !== "")
      errs.monthly_salary = "After deductions, available rent budget is ₹0 or negative. Please adjust.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        job_location: form.job_location,
        monthly_salary: toNum(form.monthly_salary),
        monthly_emi: toNum(form.monthly_emi),
        monthly_savings_goal: toNum(form.monthly_savings_goal),
        outside_spending_budget: toNum(form.outside_spending_budget),
        commute_tolerance: form.commute_tolerance,
        lifestyle_preference: form.lifestyle_preference,
        food_preference: form.food_preference,
      };
      const res = await fetch("http://localhost:8000/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { detail?: string }).detail ?? `Server error: ${res.status}`);
      }
      const data: BudgetResult = await res.json();
      onSuccess(form, data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unable to connect to the server. Please ensure the backend is running.";
      setApiError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const salaryFilled = form.monthly_salary !== "" && toNum(form.monthly_salary) > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* ── Section 1: Personal ── */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-card space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-primary/70">
          Personal Info
        </h3>

        <div>
          <FieldLabel icon={<MapPin size={14} />}>Full Name</FieldLabel>
          <TextInput
            id="full_name"
            value={form.full_name}
            onChange={(v) => set("full_name", v)}
            placeholder="e.g. Rahul Sharma"
            error={errors.full_name}
          />
        </div>

        <div>
          <FieldLabel icon={<MapPin size={14} />}>Job Location</FieldLabel>
          <SelectInput
            id="job_location"
            value={form.job_location}
            onChange={(v) => set("job_location", v)}
            options={JOB_LOCATIONS}
            placeholder="Select your work location"
            error={errors.job_location}
          />
        </div>
      </div>

      {/* ── Section 2: Financials ── */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-card space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-primary/70">
          Financial Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel icon={<IndianRupee size={14} />}>Monthly Salary</FieldLabel>
            <NumberInput
              id="monthly_salary"
              value={form.monthly_salary}
              onChange={(v) => set("monthly_salary", v)}
              placeholder="e.g. 80000"
              error={errors.monthly_salary}
            />
          </div>
          <div>
            <FieldLabel icon={<IndianRupee size={14} />}>Monthly EMI</FieldLabel>
            <NumberInput
              id="monthly_emi"
              value={form.monthly_emi}
              onChange={(v) => set("monthly_emi", v)}
              placeholder="e.g. 10000"
              error={errors.monthly_emi}
            />
          </div>
          <div>
            <FieldLabel icon={<IndianRupee size={14} />}>Monthly Savings Goal</FieldLabel>
            <NumberInput
              id="monthly_savings_goal"
              value={form.monthly_savings_goal}
              onChange={(v) => set("monthly_savings_goal", v)}
              placeholder="e.g. 15000"
              error={errors.monthly_savings_goal}
            />
          </div>
          <div>
            <FieldLabel icon={<IndianRupee size={14} />}>Outside Spending Budget</FieldLabel>
            <NumberInput
              id="outside_spending_budget"
              value={form.outside_spending_budget}
              onChange={(v) => set("outside_spending_budget", v)}
              placeholder="e.g. 8000"
              error={errors.outside_spending_budget}
            />
          </div>
        </div>

        {/* Live Budget Preview */}
        {salaryFilled && (
          <div
            className={`mt-2 rounded-xl px-4 py-3 flex items-center gap-3 transition-all
              ${liveRentBudget > 0
                ? "bg-primary/8 border border-primary/20"
                : "bg-destructive/8 border border-destructive/20"
              }`}
          >
            {liveRentBudget > 0 ? (
              <CheckCircle size={18} className="text-primary shrink-0" />
            ) : (
              <AlertCircle size={18} className="text-destructive shrink-0" />
            )}
            <div>
              <p className="text-xs text-muted-foreground font-medium">Available Rent Budget</p>
              <p
                className={`text-lg font-bold font-display ${
                  liveRentBudget > 0 ? "text-primary" : "text-destructive"
                }`}
              >
                ₹{liveRentBudget > 0 ? liveRentBudget.toLocaleString("en-IN") : 0} / month
              </p>
              {liveRentBudget <= 0 && (
                <p className="text-xs text-destructive mt-0.5">
                  Your deductions exceed your salary. Please review.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Section 3: Lifestyle ── */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-card space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-primary/70">
          Lifestyle Preferences
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel icon={<Clock size={14} />}>Commute Tolerance</FieldLabel>
            <SelectInput
              id="commute_tolerance"
              value={form.commute_tolerance}
              onChange={(v) => set("commute_tolerance", v)}
              options={COMMUTE_OPTIONS}
              placeholder="Max commute time"
              error={errors.commute_tolerance}
            />
          </div>
          <div>
            <FieldLabel icon={<Heart size={14} />}>Lifestyle Preference</FieldLabel>
            <SelectInput
              id="lifestyle_preference"
              value={form.lifestyle_preference}
              onChange={(v) => set("lifestyle_preference", v)}
              options={LIFESTYLE_OPTIONS}
              placeholder="Neighbourhood vibe"
              error={errors.lifestyle_preference}
            />
          </div>
          <div>
            <FieldLabel icon={<Utensils size={14} />}>Food Preference</FieldLabel>
            <SelectInput
              id="food_preference"
              value={form.food_preference}
              onChange={(v) => set("food_preference", v)}
              options={FOOD_OPTIONS}
              placeholder="Dietary preference"
              error={errors.food_preference}
            />
          </div>
        </div>
      </div>

      {/* ── API Error ── */}
      {apiError && (
        <div className="flex items-start gap-3 rounded-xl bg-destructive/8 border border-destructive/20 px-4 py-3">
          <AlertCircle size={18} className="text-destructive mt-0.5 shrink-0" />
          <p className="text-sm text-destructive">{apiError}</p>
        </div>
      )}

      {/* ── Submit ── */}
      <button
        id="profile-submit-btn"
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3.5 rounded-xl font-semibold text-sm text-primary-foreground
          bg-gradient-primary shadow-glow
          hover:opacity-90 active:scale-[0.99]
          disabled:opacity-60 disabled:cursor-not-allowed
          transition-all duration-200 flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Saving Profile…
          </>
        ) : (
          "Calculate Budget & Continue →"
        )}
      </button>
    </form>
  );
}
