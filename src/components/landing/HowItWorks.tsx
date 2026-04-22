import { UserCircle2, MapPinned, Home, MessageSquareText, CalendarClock, CalendarCheck2 } from "lucide-react";

const steps = [
  { icon: UserCircle2, title: "Profile Setup", desc: "Tell us your salary, work hours, and lifestyle preferences." },
  { icon: MapPinned, title: "Area Recommendations", desc: "Get neighborhoods that match your budget and vibe." },
  { icon: Home, title: "Accommodation Finder", desc: "Discover homes filtered by commute, cost, and comfort." },
  { icon: MessageSquareText, title: "Review Insights", desc: "AI-summarized resident reviews — the real story." },
  { icon: CalendarClock, title: "Routine Planner", desc: "A balanced daily schedule built around you." },
  { icon: CalendarCheck2, title: "Smart Booking", desc: "Reserve viewings, services, and essentials in one tap." },
];

export function HowItWorks() {
  return (
    <section id="how" className="py-24 lg:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <p className="text-sm font-semibold text-primary mb-3 tracking-wide uppercase">How it works</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
            Six steps to feeling at home, anywhere.
          </h2>
          <p className="mt-4 text-muted-foreground">
            From the moment you sign up to your first morning routine, every decision is informed by your data — not guesswork.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="group relative p-7 rounded-2xl bg-gradient-card border border-border/70 shadow-card hover:shadow-soft hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-start justify-between mb-5">
                <div className="w-12 h-12 rounded-xl bg-primary/10 grid place-items-center text-primary group-hover:bg-gradient-primary group-hover:text-primary-foreground transition-all">
                  <s.icon className="w-6 h-6" strokeWidth={1.75} />
                </div>
                <span className="text-xs font-mono text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
