// Shared step definitions used across all 6 wizard pages
export const STEPS = [
  "Your Profile",
  "Area Match",
  "Accommodation",
  "Daily Routine",
  "Budget Summary",
  "Final Plan",
] as const;

export type StepIndex = 1 | 2 | 3 | 4 | 5 | 6;

export function ProgressBar({ currentStep }: { currentStep: StepIndex }) {
  const progress = (currentStep / STEPS.length) * 100;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold text-primary uppercase tracking-widest">
          Step {currentStep} of {STEPS.length} —{" "}
          {STEPS[currentStep - 1]}
        </p>
        <p className="text-xs text-muted-foreground">
          {Math.round(progress)}% complete
        </p>
      </div>

      <div className="relative h-2 w-full rounded-full bg-secondary overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-primary transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
        {/* Step dots */}
        <div className="absolute inset-0 flex items-center justify-around">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full border-2 transition-all duration-300 ${
                i + 1 <= currentStep
                  ? "bg-primary border-primary-deep"
                  : "bg-white border-border"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-between mt-1.5">
        {STEPS.map((step, i) => (
          <p
            key={step}
            className={`text-[10px] leading-tight text-center hidden sm:block transition-colors ${
              i + 1 === currentStep
                ? "text-primary font-semibold"
                : i + 1 < currentStep
                ? "text-primary/60"
                : "text-muted-foreground"
            }`}
            style={{ width: `${100 / STEPS.length}%` }}
          >
            {step}
          </p>
        ))}
      </div>
    </div>
  );
}
