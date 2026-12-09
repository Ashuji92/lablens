import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Mail, MessageCircle, Phone } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { normalizeWhatsappPhone } from '../lib/calculator';

export function ContactPage() {
  const { session } = useAppContext();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Contact Lablens Helpline & WhatsApp Desk — Lablens';
  }, []);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length < 10 || message.trim().length < 5) {
      setError('Please enter your name, 10-digit phone number, and inquiry message.');
      setSentUrl(null);
      return;
    }
    setError(null);
    const waNumber = normalizeWhatsappPhone(session.whatsappNumber);
    const text = [
      '*Lablens Contact Inquiry*',
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Message: ${message.trim()}`,
    ].join('\n');
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
    setSentUrl(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Contact Lablens Diagnostic Desk
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Reach our patient scheduling helpline, report desk, or B2B partner onboarding team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Helpline &amp; WhatsApp</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-mono-tabular">
                  +{normalizeWhatsappPhone(session.whatsappNumber)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Email Desk</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">care@lablens.online</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Operating Hours</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Monday to Sunday · 6:30 AM – 8:30 PM
                </p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleInquiry}
          noValidate
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Direct WhatsApp Inquiry
          </h2>
          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
              Your Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="contact-phone" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
              Phone Number
            </label>
            <input
              id="contact-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="contact-msg" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
              Message
            </label>
            <textarea
              id="contact-msg"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Prepare WhatsApp Inquiry</span>
          </button>
          {sentUrl && (
            <div className="rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 p-3 text-xs space-y-1">
              <p className="font-semibold text-teal-800 dark:text-teal-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Inquiry ready to send
              </p>
              <a
                href={sentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-teal-700 dark:text-teal-300"
              >
                Open WhatsApp Chat
              </a>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
