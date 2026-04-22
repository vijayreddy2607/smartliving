import { Wallet, Heart, Brain, Activity } from "lucide-react";

const features = [
  {
    icon: Wallet,
    title: "Financial Planning",
    desc: "Map your salary against rent, transport, and lifestyle so you always know what's truly affordable.",
  },
  {
    icon: Heart,
    title: "Lifestyle Matching",
    desc: "From quiet suburbs to vibrant downtowns — find the area that fits how you actually live.",
  },
  {
    icon: Brain,
    title: "NLP Review Analysis",
    desc: "We read thousands of resident reviews and surface what locals really think about each area.",
  },
  {
    icon: Activity,
    title: "Daily Routine Simulation",
    desc: "Preview a typical day — commute, gym, groceries, meals — before you even sign a lease.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 lg:py-32 bg-gradient-soft border-y border-border/60">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <p className="text-sm font-semibold text-primary mb-3 tracking-wide uppercase">Why choose us</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
            Intelligent decisions, made calmly.
          </h2>
          <p className="mt-4 text-muted-foreground">
            We combine financial logic, lifestyle data, and language understanding to give you clarity — not noise.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="group flex gap-5 p-7 lg:p-8 rounded-2xl bg-card border border-border/70 shadow-card hover:shadow-glow transition-all"
            >
              <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-primary grid place-items-center shadow-soft">
                <f.icon className="w-6 h-6 text-primary-foreground" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-semibold text-xl text-foreground mb-2">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
