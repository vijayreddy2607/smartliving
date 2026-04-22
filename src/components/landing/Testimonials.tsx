import { Quote } from "lucide-react";

const quotes = [
  {
    name: "Aisha Rahman",
    role: "Software Engineer · moved to Berlin",
    quote:
      "I had two weeks to relocate and zero clue where to start. Smart Living narrowed it down to three neighborhoods that actually fit my budget and lifestyle. Genuinely life-changing.",
  },
  {
    name: "Diego Martínez",
    role: "Master's Student · moved to Toronto",
    quote:
      "The review analysis flagged things no listing would ever tell you — noisy streets, slow transit, unsafe areas. I trusted it more than any agent I spoke to.",
  },
  {
    name: "Priya Nair",
    role: "Product Designer · moved to Amsterdam",
    quote:
      "The routine planner blew me away. It mapped out my mornings, gym, groceries — even my coffee spot. Felt like the city was already mine before I arrived.",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="py-24 lg:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-16 text-center mx-auto">
          <p className="text-sm font-semibold text-primary mb-3 tracking-wide uppercase">Testimonials</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
            Trusted by movers around the world.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {quotes.map((q) => (
            <figure
              key={q.name}
              className="p-7 rounded-2xl bg-gradient-card border border-border/70 shadow-card flex flex-col"
            >
              <Quote className="w-7 h-7 text-primary/40 mb-4" />
              <blockquote className="text-foreground/90 leading-relaxed flex-1">
                "{q.quote}"
              </blockquote>
              <figcaption className="mt-6 pt-6 border-t border-border/70">
                <div className="font-semibold text-foreground">{q.name}</div>
                <div className="text-sm text-muted-foreground">{q.role}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
