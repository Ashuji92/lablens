import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Moon,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme, session, hardLogout } = useAppContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  const handleResetCache = async () => {
    await hardLogout();
    navigate(session.authenticated ? '/login' : '/');
    window.location.reload();
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
      isActive
        ? 'border-teal-600 text-slate-900 dark:text-slate-100 dark:border-teal-400'
        : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sticky Single-Row 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            Lablens
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>
              Book Test
            </NavLink>
            <NavLink to="/offers" className={navLinkClass}>
              Test Offers
            </NavLink>
            <NavLink to="/blog" className={navLinkClass}>
              Health Guides
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            {session.authenticated ? (
              <Link
                to="/calculator"
                className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors whitespace-nowrap shrink-0"
              >
                B2B Calculator
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors whitespace-nowrap shrink-0"
              >
                Partner Portal
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-2">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Book Test
              </Link>
              <Link
                to="/offers"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Test Offers
              </Link>
              <Link
                to="/blog"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Health Guides
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Contact
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Non-sticky Utility & Clinical Trust Ribbon */}
      <div className="no-print bg-slate-100/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              ISO 9001:2015 Certified Processes
            </span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span>Free Home Collection (Orders Rs.499+)</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">Same-Day Digital Reports</span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={`tel:+${session.whatsappNumber}`}
              className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300"
            >
              <Phone className="w-3.5 h-3.5" />
              Helpline
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetCache}
              aria-label="Clear cached session and reload"
              title="Clear cached session & reload"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Cache</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Unified Footer */}
      <footer className="no-print mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
          {/* Marketing CTA Banner */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                Doorstep Phlebotomy · 6:30 AM to 8:30 PM Daily
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Need a morning blood test at home?
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Book certified home sample collection in under 60 seconds or compare discounted health packages online.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/"
                className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors whitespace-nowrap"
              >
                Book Home Visit
              </Link>
              <Link
                to="/offers"
                className="px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                View Packages
              </Link>
            </div>
          </div>

          {/* Contact & Navigation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
            <div className="space-y-2.5">
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                Lablens Diagnostics
              </p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                ISO 9001:2015 aligned clinical pathology and B2B diagnostic partner network serving patients, physicians, and collection clinics.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-white">Patient Services</p>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/" className="hover:text-teal-600 dark:hover:text-teal-400">
                    Home Sample Booking
                  </Link>
                </li>
                <li>
                  <Link to="/offers" className="hover:text-teal-600 dark:hover:text-teal-400">
                    Test Rates &amp; Packages
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-teal-600 dark:hover:text-teal-400">
                    Blood Test Knowledge Center
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-teal-600 dark:hover:text-teal-400">
                    Partner Portal Sign In
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-white">Compliance &amp; Policies</p>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/about" className="hover:text-teal-600 dark:hover:text-teal-400">
                    About Us &amp; Editorial Policy
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="hover:text-teal-600 dark:hover:text-teal-400">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-teal-600 dark:hover:text-teal-400">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/disclaimer" className="hover:text-teal-600 dark:hover:text-teal-400">
                    Medical Disclaimer
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-white">Lab Desk Contact</p>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>Support: care@lablens.online</li>
                <li>Hours: Mon–Sun, 6:30 AM – 8:30 PM</li>
                <li>
                  <Link to="/contact" className="hover:text-teal-600 dark:hover:text-teal-400">
                    Send Inquiry / Helpline
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Lablens Diagnostics (lablens.online). All rights reserved.</p>
            <p>Educational diagnostic guides do not replace physician consultation.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
