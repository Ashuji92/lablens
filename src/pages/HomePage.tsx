import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Clock, Home, Building2, MessageCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { buildWhatsAppBookingMessage, buildWhatsAppBookingUrl } from '../lib/calculator';
import type { BookingFormValues } from '../types/lablens';

const TIME_SLOTS = [
  '06:30 AM - 08:00 AM (Fasting Slot)',
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:30 PM',
  '04:00 PM - 07:30 PM',
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function HomePage() {
  const [searchParams] = useSearchParams();
  const { session } = useAppContext();

  const prefilledTest = searchParams.get('test') || '';

  const [values, setValues] = useState<BookingFormValues>({
    patientName: '',
    ageGender: '',
    phone: '',
    visitType: 'home',
    preferredDate: getTodayIso(),
    timeSlot: TIME_SLOTS[0],
    testsQuery: prefilledTest,
    address: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormValues, string>>>({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [submittedPreview, setSubmittedPreview] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [phlebImgFailed, setPhlebImgFailed] = useState(false);

  useEffect(() => {
    document.title = 'Lablens — Home Sample Collection & Diagnostic Testing';
  }, []);

  useEffect(() => {
    if (prefilledTest) {
      setValues((prev) => ({ ...prev, testsQuery: prefilledTest }));
    }
  }, [prefilledTest]);

  const updateField = <K extends keyof BookingFormValues>(field: K, value: BookingFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof BookingFormValues, string>> = {};

    if (values.patientName.trim().length < 2) {
      nextErrors.patientName = 'Enter the patient full name.';
    }
    if (values.ageGender.trim().length < 2) {
      nextErrors.ageGender = 'Enter age and gender (e.g., 34 / Female).';
    }
    if (values.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (!values.preferredDate) {
      nextErrors.preferredDate = 'Select a preferred collection date.';
    }
    if (values.testsQuery.trim().length < 2) {
      nextErrors.testsQuery = 'Specify at least one blood test or health package.';
    }
    if (values.visitType === 'home' && values.address.trim().length < 6) {
      nextErrors.address = 'Enter complete home collection address and landmark.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmittedUrl(null);
      return;
    }

    const url = buildWhatsAppBookingUrl(values, session.whatsappNumber);
    const preview = buildWhatsAppBookingMessage(values);
    setSubmittedUrl(url);
    setSubmittedPreview(preview);

    // Attempt direct launch in user-initiated submit handler without blocking SPA state
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  return (
    <div className="space-y-16 pb-8">
      {/* Hero + Direct WhatsApp Booking Split */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Narrative & Clinical Proof */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
                Home Sample Collection · Walk-In Lab · Digital Reports
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.15rem)', textWrap: 'balance' }}
              >
                Transparent diagnostic testing from your doorstep.
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Compare upfront patient test rates, prepare accurately with physician-reviewed blood test guides, and schedule certified home phlebotomy directly on WhatsApp without creating an account.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/offers"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Browse Test Offers
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  Read 25+ Test Prep Guides
                </Link>
              </div>
            </div>

            {/* Editorial Visual */}
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 aspect-[16/9]">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_diagnostic_lab_1796782837525.jpg"
                  alt="Automated hematology and biochemistry analyzers inside Lablens clinical pathology lab"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-sm text-slate-500">
                  Lablens Clinical Pathology Facility
                </div>
              )}
            </div>
          </div>

          {/* Right Direct WhatsApp Appointment Booking Card */}
          <div className="lg:col-span-6">
            <div className="h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-7 flex flex-col justify-between">
              <div className="space-y-5">
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Book Sample Collection
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Instant WhatsApp confirmation · Pay after collection via UPI or cash
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {/* Visit Type Segmented Control */}
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Visit Type
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateField('visitType', 'home')}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors ${
                          values.visitType === 'home'
                            ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        <Home className="w-4 h-4" />
                        <span>Home Collection</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateField('visitType', 'lab')}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors ${
                          values.visitType === 'lab'
                            ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        <Building2 className="w-4 h-4" />
                        <span>Lab Visit</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Patient Name
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        placeholder="e.g. Aarav Sharma"
                        value={values.patientName}
                        onChange={(e) => updateField('patientName', e.target.value)}
                        className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      {errors.patientName && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.patientName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-age-gender"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Age / Gender
                      </label>
                      <input
                        id="booking-age-gender"
                        type="text"
                        placeholder="e.g. 34 / Female"
                        value={values.ageGender}
                        onChange={(e) => updateField('ageGender', e.target.value)}
                        className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      {errors.ageGender && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.ageGender}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        placeholder="10-digit mobile"
                        value={values.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Preferred Date
                      </label>
                      <div className="relative">
                        <input
                          id="booking-date"
                          type="date"
                          min={getTodayIso()}
                          value={values.preferredDate}
                          onChange={(e) => updateField('preferredDate', e.target.value)}
                          className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                        />
                      </div>
                      {errors.preferredDate && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.preferredDate}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-slot"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Preferred Time Slot
                    </label>
                    <select
                      id="booking-slot"
                      value={values.timeSlot}
                      onChange={(e) => updateField('timeSlot', e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-tests"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Tests or Health Package
                    </label>
                    <input
                      id="booking-tests"
                      type="text"
                      placeholder="e.g. CBC, Thyroid Profile, Full Body Checkup"
                      value={values.testsQuery}
                      onChange={(e) => updateField('testsQuery', e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    {errors.testsQuery && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.testsQuery}</p>
                    )}
                  </div>

                  {values.visitType === 'home' && (
                    <div>
                      <label
                        htmlFor="booking-address"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Home Collection Address
                      </label>
                      <textarea
                        id="booking-address"
                        rows={2}
                        placeholder="Flat / House No., Street, Area & Landmark"
                        value={values.address}
                        onChange={(e) => updateField('address', e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.address}</p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Confirm &amp; Book on WhatsApp</span>
                  </button>
                </form>

                {submittedUrl && submittedPreview && (
                  <div
                    role="status"
                    className="rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/40 p-4 space-y-2.5"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-teal-800 dark:text-teal-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>WhatsApp Booking Summary Prepared</span>
                    </div>
                    <pre className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                      {submittedPreview}
                    </pre>
                    <a
                      href={submittedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300 underline"
                    >
                      Open WhatsApp Dispatch Link
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Highlights Strip */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-slate-200 dark:border-slate-800 py-8">
          <div className="space-y-1.5">
            <p className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              6:30 AM – 8:30 PM
            </p>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Early Morning Fasting Slots
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Punctual home phlebotomy timed for overnight fasting glucose, lipid, and thyroid draws.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              4–8 Hours
            </p>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Digital Report Turnaround
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Pathologist-verified PDF reports delivered straight to your WhatsApp and email.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              25+ Guides
            </p>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Evidence-Based Prep Index
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Check exact sample tubes, fasting rules, and clinical interpretation before booking.
            </p>
          </div>
        </div>
      </section>

      {/* Home Phlebotomy & B2B Partner Split */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] bg-slate-100 dark:bg-slate-900">
            {!phlebImgFailed ? (
              <img
                src="/src/assets/images/home_sample_collection_1796782837986.jpg"
                alt="Certified phlebotomist with sterile barcoded blood collection tubes for home visit"
                referrerPolicy="no-referrer"
                onError={() => setPhlebImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-sm text-slate-500">
                Certified Home Collection
              </div>
            )}
          </div>

          <div className="space-y-4">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              01. Patient-First Collection Protocol
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Single-use sterile kits &amp; cold-chain sample transport.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Every home sample is barcoded at your bedside, stored in temperature-monitored insulated carriers, and processed on calibrated analyzers under ISO 9001:2015 quality controls.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                7 Days Open
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                STAT Fever &amp; Cardiac Panels
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
