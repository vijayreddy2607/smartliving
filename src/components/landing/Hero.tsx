import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-hero">
      {/* Floating soft orbs */}
      <div className="absolute top-20 -left-24 w-96 h-96 rounded-full bg-primary/15 blur-3xl animate-float-slow" />
      <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-primary-soft/20 blur-3xl animate-float-slow [animation-delay:-6s]" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-28 lg:pt-28 lg:pb-36">
        <div className="max-w-3xl mx-auto text-center animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/70 backdrop-blur border border-border/60 text-xs font-medium text-primary-deep mb-8">
            <MapPin className="w-3.5 h-3.5" />
            Built for newcomers, by people who've moved
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-[1.05]">
            Your Personal Guide to{" "}
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              Life in a New City
            </span>
          </h1>

          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Relocating for work or studies? Smart Living Ecosystem helps you find the right
            neighborhood, accommodation, and daily routine — tailored to your salary, lifestyle,
            and goals.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/profile"
              className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-primary text-primary-foreground font-medium shadow-glow hover:shadow-soft transition-all"
            >
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#how"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-background/80 backdrop-blur border border-border text-foreground font-medium hover:bg-background transition-colors"
            >
              See how it works
            </a>
          </div>

          <div className="mt-14 flex flex-wrap justify-center gap-x-10 gap-y-3 text-sm text-muted-foreground">
            <div><span className="font-semibold text-foreground">12k+</span> guided relocations</div>
            <div><span className="font-semibold text-foreground">120+</span> cities covered</div>
            <div><span className="font-semibold text-foreground">4.9/5</span> user rating</div>
          </div>
        </div>
      </div>
    </section>
  );
}
