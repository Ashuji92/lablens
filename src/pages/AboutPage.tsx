import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { ComplianceShell } from '../components/ComplianceShell';

export function AboutPage() {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    document.title = 'About Us & Editorial Policy — Lablens Diagnostics';
  }, []);

  return (
    <ComplianceShell
      kicker="About Lablens · ISO 9001:2015 Aligned Quality"
      title="About Us & Editorial Policy"
      subtitle="Lablens (lablens.online) delivers transparent preventive diagnostic pricing for patients alongside dedicated B2B rate workflows for referring physicians and partner collection clinics."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] bg-slate-100 dark:bg-slate-900">
          {!imgErr ? (
            <img
              src="/src/assets/images/b2b_partner_portal_1796782839120.jpg"
              alt="Physician reviewing digital laboratory reports and partner diagnostic estimates"
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-sm text-slate-500">
              Lablens Clinical Partner Desk
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            01. Diagnostic Standards &amp; Calibration
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Every specimen booked through Lablens follows standardized pre-analytical handling—barcoded single-use vacuum tubes at the point of collection, temperature-monitored insulated transport, and multi-level internal quality control (IQC) checks prior to pathologist validation.
          </p>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <span>ISO 9001:2015 aligned quality management and specimen chain-of-custody.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <span>External Quality Assessment Scheme (EQAS) proficiency participation.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <span>Clear separation between retail patient offers and invite-only B2B partner slabs.</span>
            </li>
          </ul>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          02. Clinical Editorial &amp; Content Review Policy
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Our Diagnostic Knowledge Center features 25+ blood test guides written to help patients understand preparation rules, specimen requirements, fasting windows, and clinical test context before visiting a lab or scheduling home collection.
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
          <li>
            <strong className="text-slate-800 dark:text-slate-200">Evidence-Based Sourcing:</strong>{' '}
            Pre-analytical instructions (fasting duration, tube additives such as EDTA/Fluoride/Citrate, and medication interference such as biotin or iron tablets) follow established clinical laboratory standards.
          </li>
          <li>
            <strong className="text-slate-800 dark:text-slate-200">Periodic Updates:</strong>{' '}
            Guides carry visible update dates and are reviewed whenever assay workflows or clinical screening thresholds change.
          </li>
          <li>
            <strong className="text-slate-800 dark:text-slate-200">Editorial Independence:</strong>{' '}
            Advertising placements never influence test preparation guidance or clinical explanations.
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Editorial &amp; Compliance Desk
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Questions or clinical feedback? Email{' '}
            <span className="font-medium text-slate-900 dark:text-slate-200">care@lablens.online</span>{' '}
            or reach our support desk directly.
          </p>
        </div>
        <Link
          to="/contact"
          className="px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          Contact Desk
        </Link>
      </section>
    </ComplianceShell>
  );
}
