import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ComplianceShell } from '../components/ComplianceShell';

export function DisclaimerPage() {
  useEffect(() => {
    document.title = 'Medical & Educational Disclaimer — Lablens Diagnostics';
  }, []);

  return (
    <ComplianceShell
      kicker="Clinical & Educational Notice"
      title="Medical Disclaimer"
      subtitle="Important clinical limitations regarding diagnostic blood test guides, reference intervals, and online scheduling on Lablens."
    >
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          01. Informational &amp; Educational Purpose Only
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          All blood test descriptions, preparation checklists, sample tube notes, and reference examples published in the Lablens Health Guides are provided solely for general educational and informational purposes. Nothing on this website constitutes medical advice, clinical diagnosis, prescription guidance, or a substitute for consultation with a licensed physician.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          02. No Doctor-Patient Relationship
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Using this website, reading health articles, or booking sample collection through WhatsApp does not establish a doctor-patient relationship. Always interpret completed laboratory reports alongside your treating physician, who evaluates results in the context of your symptoms, medical history, and medications.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          03. Laboratory Reference Interval Variations
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Normal reference ranges vary across laboratory analyzers, assay reagents, patient age, biological sex, pregnancy trimester, altitude, and clinical status. Always rely on the specific reference interval printed on your final pathologist-signed report.
        </p>
      </section>

      <section className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 p-5 space-y-2">
        <h2 className="font-display text-base font-bold text-rose-900 dark:text-rose-200">
          04. Emergency Medical Care Notice
        </h2>
        <p className="text-sm text-rose-800 dark:text-rose-300 leading-relaxed">
          Never delay urgent medical attention because of information read on this site. If you or someone nearby experiences acute chest pain, difficulty breathing, sudden weakness, severe bleeding, or loss of consciousness, contact local emergency services or visit the nearest hospital emergency department immediately rather than scheduling home sample collection.
        </p>
      </section>

      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
        >
          Return to Home Booking
        </Link>
      </div>
    </ComplianceShell>
  );
}
