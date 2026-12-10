import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-surface-muted">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Zap className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-ink">EV Buddy</span>
            </div>
            <p className="mt-3 max-w-md text-sm text-ink-secondary">
              India&apos;s electric vehicle charging marketplace connecting EV drivers with verified
              public and private charging stations. Find. Book. Charge. Earn.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-ink">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li><Link to="/dashboard/explore" className="hover:text-brand-700">Find a Charger</Link></li>
              <li><Link to="/register" className="hover:text-brand-700">Create Account</Link></li>
              <li><Link to="/login?role=provider" className="hover:text-brand-700">List Your Charger</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-ink">Support</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li><a href="#faq" className="hover:text-brand-700">FAQs</a></li>
              <li><a href="#how-it-works" className="hover:text-brand-700">How It Works</a></li>
              <li><span className="text-ink-muted">support@evbuddy.in</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-xs text-ink-muted">
          © {new Date().getFullYear()} EV Buddy. Built for the Indian EV ecosystem.
        </div>
      </div>
    </footer>
  );
}