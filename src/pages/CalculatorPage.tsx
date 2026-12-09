import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  LogOut,
  MessageCircle,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { fetchRates } from '../lib/api';
import {
  buildWhatsAppEstimateUrl,
  computeCartTotals,
  extractCategories,
  filterDiagnosticItems,
} from '../lib/calculator';
import { saveEstimateToFirestore } from '../lib/firebase';
import type { DiagnosticItem, PartnerRole, RatesPayload } from '../types/lablens';

type ViewScope = 'all' | 'test' | 'package';

export function CalculatorPage() {
  const { session, loadingSession, hardLogout } = useAppContext();
  const navigate = useNavigate();

  const [model, setModel] = useState<PartnerRole>('doctor');
  const [modelInitialized, setModelInitialized] = useState(false);

  const [data, setData] = useState<RatesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [scope, setScope] = useState<ViewScope>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [patientLabel, setPatientLabel] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'B2B Partner Rate Calculator — Lablens';
  }, []);

  useEffect(() => {
    if (!loadingSession && !session.authenticated) {
      navigate('/login?redirect=/calculator', { replace: true });
    }
  }, [loadingSession, session.authenticated, navigate]);

  useEffect(() => {
    if (session.user && !modelInitialized) {
      setModel(session.user.role === 'clinic' ? 'clinic' : 'doctor');
      setModelInitialized(true);
    }
  }, [session.user, modelInitialized]);

  const loadRates = useCallback(
    async (targetModel: PartnerRole, forceRefresh = false) => {
      if (!session.authenticated) return;
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const payload = await fetchRates(targetModel, forceRefresh);
        setData(payload);
      } catch (err) {
        const typed = err as Error & { status?: number };
        if (typed.status === 401) {
          navigate('/login?redirect=/calculator', { replace: true });
          return;
        }
        setError(typed.message || 'Unable to load B2B diagnostic rates.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [session.authenticated, navigate],
  );

  useEffect(() => {
    if (session.authenticated && modelInitialized) {
      void loadRates(model, false);
    }
  }, [session.authenticated, modelInitialized, model, loadRates]);

  const combinedItems = useMemo(() => {
    if (!data) return [];
    if (scope === 'test') return data.tests;
    if (scope === 'package') return data.packages;
    return [...data.packages, ...data.tests];
  }, [data, scope]);

  const categories = useMemo(() => extractCategories(combinedItems), [combinedItems]);

  useEffect(() => {
    setSelectedCategory('All');
  }, [scope, model]);

  const filteredItems = useMemo(
    () => filterDiagnosticItems(combinedItems, searchQuery, selectedCategory),
    [combinedItems, searchQuery, selectedCategory],
  );

  // Resolve cart items against current active rate model so switching Doctor <-> Clinic recalculates automatically
  const cartItems: DiagnosticItem[] = useMemo(() => {
    if (!data) return [];
    const catalogMap = new Map<string, DiagnosticItem>();
    for (const item of [...data.packages, ...data.tests]) {
      catalogMap.set(item.name, item);
    }
    return selectedIds.map((name) => catalogMap.get(name)).filter((x): x is DiagnosticItem => Boolean(x));
  }, [data, selectedIds]);

  const totals = useMemo(() => computeCartTotals(cartItems), [cartItems]);

  const toggleCartItem = (item: DiagnosticItem) => {
    setSelectedIds((prev) =>
      prev.includes(item.name) ? prev.filter((id) => id !== item.name) : [...prev, item.name],
    );
  };

  const handleClearCart = () => {
    setSelectedIds([]);
    setPatientLabel('');
    setSavedNotice(null);
  };

  const handlePrint = async () => {
    if (cartItems.length === 0) return;
    const partnerDisplay = session.user?.clinicName || session.user?.fullName || 'Lablens Partner';
    try {
      const summary = cartItems
        .map((i) => `${i.name} (MRP Rs.${i.mrp} / B2B Rs.${i.rate})`)
        .join('; ');
      await saveEstimateToFirestore({
        model,
        patientLabel: patientLabel.trim() || 'Walk-in Estimate',
        itemCount: totals.itemCount,
        totalMrp: totals.totalMrp,
        totalB2b: totals.totalRate,
        margin: totals.totalMargin,
        summaryText: `${partnerDisplay}: ${summary}`,
      });
    } catch {
      // Firestore save is optional if logged in via server session only
    }
    window.print();
  };

  const handleShareWhatsApp = () => {
    if (cartItems.length === 0) return;
    const partnerName = session.user?.clinicName || session.user?.fullName || 'Lablens Partner';
    const url = buildWhatsAppEstimateUrl(
      cartItems,
      model,
      partnerName,
      patientLabel,
      session.whatsappNumber,
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
    setSavedNotice('WhatsApp estimate link opened.');
  };

  const handleLogout = async () => {
    await hardLogout();
    navigate('/login', { replace: true });
  };

  if (loadingSession || !session.authenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Verifying partner session...
      </div>
    );
  }

  return (
    <div data-model={model} className="pb-24">
      {/* Screen Interactive Workspace */}
      <div className="no-print max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Partner Toolbar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
              <span className="font-semibold model-text">
                {model === 'doctor' ? 'Doctor B2B Rate Model' : 'Clinic Slab Rate Model'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{session.user?.fullName}</span>
              {session.user?.clinicName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{session.user.clinicName}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Partner B2B Rate Calculator
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Role / Slab Switcher */}
            <div
              role="group"
              aria-label="Rate model switcher"
              className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setModel('doctor')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  model === 'doctor'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Doctor B2B
              </button>
              <button
                type="button"
                onClick={() => setModel('clinic')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  model === 'clinic'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Clinic Slab
              </button>
            </div>

            <button
              type="button"
              onClick={() => loadRates(model, true)}
              disabled={refreshing}
              aria-label="Refresh rates from sheet"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Selection Summary & Actions Panel */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Selected Items</p>
              <p className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                {totals.itemCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Retail MRP</p>
              <p className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                Rs.{totals.totalMrp}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {model === 'clinic' ? 'Clinic B2B Total' : 'Doctor B2B Total'}
              </p>
              <p className="font-mono-tabular text-xl font-bold model-text">
                Rs.{totals.totalRate}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Partner Margin</p>
              <p className="font-mono-tabular text-xl font-bold text-emerald-700 dark:text-emerald-400">
                Rs.{totals.totalMargin}{' '}
                <span className="text-xs font-medium">({totals.savingsPercent}%)</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <input
              type="text"
              aria-label="Patient or OPD reference label for estimate"
              placeholder="Optional patient name / OPD ref for estimate..."
              value={patientLabel}
              onChange={(e) => setPatientLabel(e.target.value)}
              className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrint}
                disabled={cartItems.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Estimate</span>
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                disabled={cartItems.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg model-bg text-white disabled:opacity-40 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Share on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleClearCart}
                disabled={cartItems.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {savedNotice && (
            <p className="text-xs font-medium model-text">{savedNotice}</p>
          )}
        </section>

        {/* Search & Filter Controls */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg self-start">
              {(
                [
                  { id: 'all', label: 'All Items' },
                  { id: 'package', label: 'Packages' },
                  { id: 'test', label: 'Individual Tests' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    scope === tab.id
                      ? 'bg-white dark:bg-slate-900 model-text shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="Search B2B tests, sample tubes, preparation, or included parameters"
                placeholder="Search test, EDTA/Serum, fasting, or included test..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'model-bg model-border text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Diagnostic Rate Catalog */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-6 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
            <p className="font-semibold text-slate-900 dark:text-white">
              No diagnostic tests matched "{searchQuery}"
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg model-bg text-white"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => {
              const isSelected = selectedIds.includes(item.name);
              const margin = Math.max(0, item.mrp - item.rate);
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-slate-50 dark:bg-slate-900/90 model-border'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold model-text">
                        {item.kind === 'package' ? 'Package' : 'Test'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {item.sampleType}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.preparation}</span>
                    </div>

                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </h2>

                    {item.includedTests && item.includedTests.length > 0 && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Includes: {item.includedTests.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="text-left sm:text-right">
                      <div className="flex items-baseline sm:justify-end gap-2">
                        <span className="font-mono-tabular text-lg font-bold model-text">
                          Rs.{item.rate}
                        </span>
                        <span className="font-mono-tabular text-xs text-slate-400">
                          MRP Rs.{item.mrp}
                        </span>
                      </div>
                      <p className="font-mono-tabular text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        Margin Rs.{margin}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCartItem(item)}
                      aria-label={
                        isSelected ? `Remove ${item.name} from estimate` : `Add ${item.name} to estimate`
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'model-bg text-white'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact Sticky Bottom Cart Bar (<= 56px height to respect 15% mobile sticky cap) */}
      {cartItems.length > 0 && (
        <div className="no-print fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-4xl mx-auto h-full px-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs sm:text-sm font-mono-tabular">
              <span className="font-bold text-slate-900 dark:text-white">
                {totals.itemCount} selected
              </span>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <span className="font-bold model-text">B2B Rs.{totals.totalRate}</span>
              <span className="hidden sm:inline text-emerald-700 dark:text-emerald-400">
                Margin Rs.{totals.totalMargin}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrint}
                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              >
                Print
              </button>
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="px-3 py-1.5 text-xs font-semibold rounded-md model-bg text-white"
              >
                WhatsApp Quote
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print-Only Branded B2B Estimate Sheet */}
      <div className="hidden print-only max-w-3xl mx-auto p-6 space-y-6">
        <div className="flex items-start justify-between border-b border-slate-300 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Lablens Diagnostic Estimate</h1>
            <p className="text-xs text-slate-600">
              Model: {model === 'clinic' ? 'Clinic Slab B2B' : 'Doctor B2B'} · Partner:{' '}
              {session.user?.clinicName || session.user?.fullName}
            </p>
            {patientLabel.trim() && (
              <p className="text-xs text-slate-700 mt-1">Patient / Reference: {patientLabel.trim()}</p>
            )}
          </div>
          <div className="text-right text-xs text-slate-600">
            <p>lablens.online</p>
            <p>{new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-300">
              <th className="py-2 pr-3 font-semibold">Test / Package</th>
              <th className="py-2 pr-3 font-semibold">Sample &amp; Prep</th>
              <th className="py-2 pr-3 text-right font-semibold">MRP</th>
              <th className="py-2 text-right font-semibold">B2B Rate</th>
            </tr>
          </thead>
          <tbody>
            {cartItems.map((item) => (
              <tr key={item.id} className="border-b border-slate-200">
                <td className="py-2 pr-3 font-medium">{item.name}</td>
                <td className="py-2 pr-3 text-slate-600">
                  {item.sampleType} · {item.preparation}
                </td>
                <td className="py-2 pr-3 text-right font-mono-tabular">Rs.{item.mrp}</td>
                <td className="py-2 text-right font-mono-tabular font-semibold">Rs.{item.rate}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Total MRP:</span>
              <span className="font-mono-tabular font-semibold">Rs.{totals.totalMrp}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Partner B2B:</span>
              <span className="font-mono-tabular font-bold">Rs.{totals.totalRate}</span>
            </div>
            <div className="flex justify-between border-t border-slate-300 pt-1">
              <span>Partner Margin:</span>
              <span className="font-mono-tabular font-bold">
                Rs.{totals.totalMargin} ({totals.savingsPercent}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
