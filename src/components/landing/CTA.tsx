import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function CTA() {
  return (
    <section id="cta" className="py-24 lg:py-32 bg-background">
      <div className="max-w-5xl mx-auto px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-10 lg:p-16 text-center shadow-glow">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-primary-foreground/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-primary-foreground/10 blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl lg:text-4xl font-bold text-primary-foreground">
              Ready to settle in, smarter?
            </h2>
            <p className="mt-4 text-primary-foreground/80 max-w-xl mx-auto">
              Build your personalized relocation plan in minutes. No credit card needed.
            </p>
            <Link
              to="/profile"
              className="mt-8 group inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-background text-foreground font-medium hover:bg-background/90 transition-colors"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
