import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { fetchRates } from '../lib/api';
import { extractCategories, filterDiagnosticItems } from '../lib/calculator';
import type { ItemKind, RatesPayload } from '../types/lablens';

export function OffersPage() {
  const [data, setData] = useState<RatesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Defaults to Packages tab per PRD
  const [activeTab, setActiveTab] = useState<ItemKind>('package');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    document.title = 'Test Rates & Health Packages — Lablens Offers';
  }, []);

  const loadCustomerRates = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const payload = await fetchRates('customer', forceRefresh);
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customer offers.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadCustomerRates(false);
  }, [loadCustomerRates]);

  const activeItems = useMemo(() => {
    if (!data) return [];
    return activeTab === 'package' ? data.packages : data.tests;
  }, [data, activeTab]);

  const categories = useMemo(() => extractCategories(activeItems), [activeItems]);

  useEffect(() => {
    setSelectedCategory('All');
  }, [activeTab]);

  const filteredItems = useMemo(
    () => filterDiagnosticItems(activeItems, searchQuery, selectedCategory),
    [activeItems, searchQuery, selectedCategory],
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            Patient Retail Pricing · Zero Hidden Collection Charges
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Diagnostic Health Packages &amp; Test Offers
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Compare standard lab MRP against Lablens direct patient offer rates. Select any package or test to pre-fill your home collection booking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadCustomerRates(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors self-start sm:self-auto shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Syncing...' : 'Refresh Rates'}</span>
        </button>
      </div>

      {/* Controls: Packages / Tests Tabs + Search + Category Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Diagnostic rate view"
            className="inline-flex p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'package'}
              onClick={() => setActiveTab('package')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'package'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Health Packages ({data?.packages.length ?? 0})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'test'}
              onClick={() => setActiveTab('test')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'test'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Individual Tests ({data?.tests.length ?? 0})
            </button>
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search tests, packages, sample type, or included biomarkers"
              placeholder="Search test, sample type, or included parameter..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-teal-600 border-teal-600 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse p-5"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-6 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No matching diagnostic items found
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Try clearing your search filter or switching between Health Packages and Individual Tests.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const savings = Math.max(0, item.mrp - item.rate);
            const savingsPct = item.mrp > 0 ? Math.round((savings / item.mrp) * 100) : 0;

            return (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                      {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.sampleType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.preparation}</span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {item.name}
                  </h2>

                  {item.includedTests && item.includedTests.length > 0 && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Includes:
                      </span>{' '}
                      {item.includedTests.join(', ')}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                        Rs.{item.rate}
                      </span>
                      {item.mrp > item.rate && (
                        <span className="font-mono-tabular text-xs text-slate-400 line-through">
                          Rs.{item.mrp}
                        </span>
                      )}
                    </div>
                    {savings > 0 && (
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 font-mono-tabular">
                        Save Rs.{savings} ({savingsPct}% off)
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/?test=${encodeURIComponent(item.name)}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Trust Note */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
        <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
        <p>
          All retail patient rates displayed here include sterile single-use collection consumables and digital PDF reporting. Are you a referring physician or collection clinic?{' '}
          <Link to="/login" className="font-semibold text-teal-700 dark:text-teal-400 underline">
            Sign in to the B2B Partner Portal
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
