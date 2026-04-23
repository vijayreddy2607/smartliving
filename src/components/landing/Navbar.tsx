import { Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/60">
      <nav className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2 font-display font-bold text-foreground">
          <span className="w-8 h-8 rounded-lg bg-gradient-primary grid place-items-center shadow-soft">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
          </span>
          <span>Smart Living</span>
        </a>
        <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#how" className="hover:text-foreground transition-colors">How it works</a>
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
        </div>
        <Link
          to="/profile"
          className="px-4 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Get Started
        </Link>
      </nav>
    </header>
  );
}
