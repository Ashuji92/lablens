import { parseDiagnosticCsv } from '../src/lib/csv.ts';
import { getBundledRates } from '../src/lib/defaultRates.ts';
import type { DiagnosticItem, RateModel, RatesPayload } from '../src/types/lablens.ts';

interface CacheEntry {
  payload: RatesPayload;
  expiresAt: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes ISR-style cache
const rateCache = new Map<RateModel, CacheEntry>();

function isSafeHttpsSheetUrl(raw: string | undefined): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.')
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

async function fetchCsvText(url: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.8' },
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function getModelEnvUrls(model: RateModel): { testsUrl: string | null; packagesUrl: string | null } {
  if (model === 'doctor') {
    return {
      testsUrl: isSafeHttpsSheetUrl(process.env.DOCTOR_TESTS_CSV_URL),
      packagesUrl: isSafeHttpsSheetUrl(process.env.DOCTOR_PACKAGES_CSV_URL),
    };
  }
  if (model === 'clinic') {
    return {
      testsUrl: isSafeHttpsSheetUrl(process.env.CLINIC_TESTS_CSV_URL),
      packagesUrl: isSafeHttpsSheetUrl(process.env.CLINIC_PACKAGES_CSV_URL),
    };
  }
  return {
    testsUrl: isSafeHttpsSheetUrl(process.env.CUSTOMER_TESTS_CSV_URL),
    packagesUrl: isSafeHttpsSheetUrl(process.env.CUSTOMER_PACKAGES_CSV_URL),
  };
}

export async function getRatesForModel(model: RateModel, forceRefresh = false): Promise<RatesPayload> {
  const cached = rateCache.get(model);
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.payload;
  }

  const bundled = getBundledRates(model);
  const { testsUrl, packagesUrl } = getModelEnvUrls(model);

  let tests: DiagnosticItem[] = bundled.tests;
  let packages: DiagnosticItem[] = bundled.packages;
  let syncedLive = false;

  if (testsUrl || packagesUrl) {
    const [testsCsv, packagesCsv] = await Promise.all([
      testsUrl ? fetchCsvText(testsUrl) : Promise.resolve(null),
      packagesUrl ? fetchCsvText(packagesUrl) : Promise.resolve(null),
    ]);

    if (testsCsv) {
      const parsedTests = parseDiagnosticCsv(testsCsv, 'test');
      if (parsedTests.length > 0) {
        tests = parsedTests;
        syncedLive = true;
      }
    }
    if (packagesCsv) {
      const parsedPackages = parseDiagnosticCsv(packagesCsv, 'package');
      if (parsedPackages.length > 0) {
        packages = parsedPackages;
        syncedLive = true;
      }
    }
  }

  const payload: RatesPayload = {
    model,
    source: syncedLive ? 'google_sheets' : 'bundled_default',
    updatedAt: new Date().toISOString(),
    tests,
    packages,
  };

  rateCache.set(model, {
    payload,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return payload;
}
