import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ComplianceShell } from '../components/ComplianceShell';

export function PrivacyPolicyPage() {
  useEffect(() => {
    document.title = 'Privacy Policy — Lablens Diagnostics';
  }, []);

  return (
    <ComplianceShell
      kicker="Legal & Privacy"
      title="Privacy Policy"
      subtitle="How Lablens (lablens.online) collects, uses, protects, and limits personal data across patient home-collection bookings, diagnostic guides, and the B2B partner portal."
    >
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          01. Patient Booking Information
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Patients can browse diagnostic test offers, read blood test guides, and schedule sample collection without creating an account. Details entered into our booking form (patient name, age/gender, phone number, preferred slot, requested tests, and collection address) are formatted directly in your browser into a WhatsApp message so you can transmit the request to our scheduling desk.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          02. B2B Partner Account &amp; Authentication Data
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Healthcare partners (referring doctors and collection clinics) who register via invite code provide their full name, clinic name, role, phone number, and email address. Passwords are salted and hashed on the server using cryptographic scrypt, and one-time verification codes (OTPs) expire within 10 minutes.
        </p>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Authenticated partner sessions use a secure, <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">HttpOnly</code> session cookie solely to authorize access to protected B2B calculators. You may end your session and purge browser storage anytime via the Logout or Reset Cache buttons.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          03. Cookies, Analytics &amp; Google AdSense Advertising
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          We store lightweight local preferences (such as your Light or Dark theme choice) in browser storage. Public informational pages on Lablens may also display advertisements served by Google AdSense.
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li>
            Third-party vendors, including Google, use cookies to serve ads based on a visitor&apos;s prior visits to this website or other websites on the internet.
          </li>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve relevant ads to visitors.
          </li>
          <li>
            You can opt out of personalized advertising by visiting{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-700 dark:text-teal-400 underline font-medium"
            >
              Google Ads Settings
            </a>{' '}
            or{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-700 dark:text-teal-400 underline font-medium"
            >
              aboutads.info
            </a>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          04. Data Retention, Security &amp; Your Rights
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          We do not sell or rent patient or partner personal contact information to third-party data brokers. Partners may request account updates or deletion by emailing{' '}
          <span className="font-medium text-slate-900 dark:text-white">care@lablens.online</span> or reaching us via our{' '}
          <Link to="/contact" className="text-teal-700 dark:text-teal-400 underline font-medium">
            Contact Desk
          </Link>
          .
        </p>
      </section>
    </ComplianceShell>
  );
}
