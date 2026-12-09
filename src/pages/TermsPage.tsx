import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ComplianceShell } from '../components/ComplianceShell';

export function TermsPage() {
  useEffect(() => {
    document.title = 'Terms of Service — Lablens Diagnostics';
  }, []);

  return (
    <ComplianceShell
      kicker="Legal & Service Terms"
      title="Terms of Service"
      subtitle="Terms governing public diagnostic booking, patient sample preparation, published offers, and invite-only access to the Lablens B2B Partner Portal."
    >
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          01. Acceptance of Terms
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          By accessing Lablens (lablens.online), submitting a WhatsApp home sample collection request, or signing into the Partner Portal, you agree to comply with these Terms of Service and applicable clinical regulations.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          02. Patient Sample Collection &amp; Fasting Responsibilities
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-700 dark:text-slate-300">
          <li>
            Patients booking fasting tests (such as Fasting Blood Sugar, Lipid Profile, Iron Studies, or Full Body Checkups) are responsible for completing the required 8–12 hour overnight fast (plain water permitted) prior to phlebotomist arrival.
          </li>
          <li>
            Patients must disclose ongoing medications—including anticoagulants, insulin, thyroid hormones, or high-dose biotin supplements—before sample collection.
          </li>
          <li>
            Booking slots requested through WhatsApp are confirmed upon availability and serviceability of your collection address.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          03. Pricing, Offers &amp; Report Turnaround
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Public patient package and test rates listed on <Link to="/offers" className="text-teal-700 dark:text-teal-400 underline font-medium">/offers</Link> reflect current promotional pricing and may be updated periodically. Turnaround times represent typical processing windows and may extend if repeat confirmation, dilution, or reflex testing is clinically warranted.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          04. B2B Partner Portal &amp; Rate Confidentiality
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Doctor B2B and Clinic Slab pricing inside <Link to="/calculator" className="text-teal-700 dark:text-teal-400 underline font-medium">/calculator</Link> is confidential and provided strictly for onboarded healthcare partners holding a valid Partner Invite Code. Sharing partner login credentials, redistributing internal B2B rate cards publicly, or automated scraping is strictly prohibited and will result in immediate account termination.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          05. Intellectual Property &amp; Changes
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          All diagnostic guides, branding, and estimate templates on Lablens belong to Lablens Diagnostics. We reserve the right to update these terms at any time; continued use after updates constitutes acceptance of the revised terms.
        </p>
      </section>
    </ComplianceShell>
  );
}
