import type { DiagnosticItem, ItemKind } from '../types/lablens';

/**
 * RFC-4180 compliant CSV parser handling quoted fields, embedded commas,
 * doubled quotes (""), and CRLF/LF line endings.
 */
export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  const text = csvText.replace(/^\uFEFF/, ''); // Strip UTF-8 BOM if present

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function parsePrice(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^\d.]/g, '');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : 0;
}

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function slugId(prefix: string, name: string, index: number): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  return `${prefix}-${clean || 'item'}-${index}`;
}

/**
 * Parses diagnostic tests or packages CSV text into structured DiagnosticItem[].
 * Expected Tests schema: Test Name | MRP | B2B (or Offer Price) | Category | Sample Type | Preparation
 * Expected Packages schema: Package Name | MRP | B2B (or Offer Price) | Category | Sample Type | Preparation | Included Tests
 */
export function parseDiagnosticCsv(csvText: string, kind: ItemKind): DiagnosticItem[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headerRow = rows[0].map(normalizeHeader);
  const findCol = (candidates: string[], fallbackIndex: number): number => {
    const idx = headerRow.findIndex((h) => candidates.some((c) => h.includes(c)));
    return idx >= 0 ? idx : fallbackIndex;
  };

  const nameIdx = findCol(['testname', 'packagename', 'name'], 0);
  const mrpIdx = findCol(['mrp', 'retail'], 1);
  const rateIdx = findCol(['b2b', 'offer', 'rate', 'slab', 'price'], 2);
  const catIdx = findCol(['category', 'dept', 'group'], 3);
  const sampleIdx = findCol(['sample', 'specimen'], 4);
  const prepIdx = findCol(['preparation', 'fasting', 'prep'], 5);
  const includedIdx = kind === 'package' ? findCol(['included', 'tests', 'parameters'], 6) : -1;

  const items: DiagnosticItem[] = [];

  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    const name = (row[nameIdx] ?? '').trim();
    if (!name) continue;

    const mrp = parsePrice(row[mrpIdx]);
    const rawRate = parsePrice(row[rateIdx]);
    const rate = rawRate > 0 ? rawRate : mrp;

    const category = (row[catIdx] ?? '').trim() || (kind === 'package' ? 'Health Packages' : 'General Pathology');
    const sampleType = (row[sampleIdx] ?? '').trim() || 'Serum / EDTA Blood';
    const preparation = (row[prepIdx] ?? '').trim() || 'No fasting required';

    let includedTests: string[] | undefined;
    if (kind === 'package' && includedIdx >= 0 && row[includedIdx]) {
      includedTests = row[includedIdx]
        .split(/[,;|]/)
        .map((t) => t.trim())
        .filter(Boolean);
    }

    items.push({
      id: slugId(kind, name, i),
      kind,
      name,
      mrp: Math.max(mrp, rate),
      rate,
      category,
      sampleType,
      preparation,
      ...(includedTests && includedTests.length > 0 ? { includedTests } : {}),
    });
  }

  return items;
}
