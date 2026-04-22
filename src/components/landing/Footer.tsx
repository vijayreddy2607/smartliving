import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gradient-soft border-t border-border/60">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2 max-w-sm">
            <div className="flex items-center gap-2 font-display font-bold text-foreground mb-4">
              <span className="w-8 h-8 rounded-lg bg-gradient-primary grid place-items-center shadow-soft">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </span>
              <span>Smart Living Ecosystem</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your Personal Guide to Life in a New City. We help you find the right area, accommodation, and routine — built around your salary and lifestyle.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm">Product</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><a href="#how" className="hover:text-foreground transition-colors">How it works</a></li>
              <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
              <li><a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm">Company</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-border/70 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Smart Living Ecosystem. All rights reserved.</p>
          <p className="text-xs text-muted-foreground">Made for newcomers, everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
