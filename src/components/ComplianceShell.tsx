import React from 'react';
import { NavLink } from 'react-router-dom';

const POLICY_LINKS = [
  { to: '/about', label: 'About Us & Editorial Policy' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/disclaimer', label: 'Medical Disclaimer' },
];

export function ComplianceShell({
  kicker,
  title,
  subtitle,
  lastUpdated = 'December 8, 2026',
  children,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  lastUpdated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Sibling Policy Navigation */}
      <nav
        aria-label="Compliance and policy pages"
        className="flex flex-wrap items-center gap-x-2 gap-y-1 pb-1 border-b border-slate-200 dark:border-slate-800"
      >
        {POLICY_LINKS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `px-3 py-2 text-xs font-semibold rounded-t-md border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-400 bg-white dark:bg-slate-900'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Page Header */}
      <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
          <span className="font-semibold text-teal-700 dark:text-teal-400">{kicker}</span>
          <span aria-hidden="true">·</span>
          <span>Effective {lastUpdated}</span>
        </div>
        <h1
          className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
          style={{ textWrap: 'balance' }}
        >
          {title}
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {subtitle}
        </p>
      </header>

      {/* Policy Content */}
      <div className="space-y-8">{children}</div>
    </div>
  );
}
