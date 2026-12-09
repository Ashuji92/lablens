import type { BookingFormValues, DiagnosticItem, RateModel } from '../types/lablens';

export interface CartTotals {
  itemCount: number;
  totalMrp: number;
  totalRate: number;
  totalMargin: number;
  savingsPercent: number;
}

export function computeCartTotals(items: DiagnosticItem[]): CartTotals {
  const totalMrp = items.reduce((sum, item) => sum + item.mrp, 0);
  const totalRate = items.reduce((sum, item) => sum + item.rate, 0);
  const totalMargin = Math.max(0, totalMrp - totalRate);
  const savingsPercent = totalMrp > 0 ? Math.round((totalMargin / totalMrp) * 100) : 0;

  return {
    itemCount: items.length,
    totalMrp,
    totalRate,
    totalMargin,
    savingsPercent,
  };
}

export function extractCategories(items: DiagnosticItem[]): string[] {
  const unique = new Set<string>();
  for (const item of items) {
    if (item.category) unique.add(item.category);
  }
  return ['All', ...Array.from(unique)];
}

export function filterDiagnosticItems(
  items: DiagnosticItem[],
  query: string,
  category: string,
): DiagnosticItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (category && category !== 'All' && item.category !== category) {
      return false;
    }
    if (!q) return true;
    const inName = item.name.toLowerCase().includes(q);
    const inCat = item.category.toLowerCase().includes(q);
    const inSample = item.sampleType.toLowerCase().includes(q);
    const inPrep = item.preparation.toLowerCase().includes(q);
    const inIncluded = item.includedTests
      ? item.includedTests.some((t) => t.toLowerCase().includes(q))
      : false;
    return inName || inCat || inSample || inPrep || inIncluded;
  });
}

export function normalizeWhatsappPhone(raw: string | undefined): string {
  const digits = (raw || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits : '919876543210';
}

export function buildWhatsAppBookingMessage(values: BookingFormValues): string {
  const visitLabel = values.visitType === 'home' ? 'Home Sample Collection' : 'Lab Center Visit';
  const lines = [
    '*Lablens Diagnostic Booking Request*',
    `Patient: ${values.patientName.trim()} (${values.ageGender.trim()})`,
    `Phone: ${values.phone.trim()}`,
    `Visit Type: ${visitLabel}`,
    `Preferred Slot: ${values.preferredDate} · ${values.timeSlot}`,
    `Requested Tests / Package: ${values.testsQuery.trim()}`,
  ];
  if (values.visitType === 'home' && values.address.trim()) {
    lines.push(`Collection Address: ${values.address.trim()}`);
  }
  lines.push('Source: lablens.online');
  return lines.join('\n');
}

export function buildWhatsAppBookingUrl(values: BookingFormValues, whatsappNumber?: string): string {
  const phone = normalizeWhatsappPhone(whatsappNumber);
  const message = buildWhatsAppBookingMessage(values);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppEstimateMessage(
  items: DiagnosticItem[],
  model: RateModel,
  partnerName: string,
  patientLabel?: string,
): string {
  const totals = computeCartTotals(items);
  const modelLabel = model === 'clinic' ? 'Clinic Slab' : 'Doctor B2B';
  const lines = [
    `*Lablens B2B Diagnostic Estimate (${modelLabel})*`,
    `Partner: ${partnerName}`,
  ];
  if (patientLabel && patientLabel.trim()) {
    lines.push(`Patient / Ref: ${patientLabel.trim()}`);
  }
  lines.push('');
  items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.name} — MRP Rs.${item.mrp} | B2B Rs.${item.rate} (${item.sampleType}, ${item.preparation})`,
    );
  });
  lines.push('');
  lines.push(`Total MRP: Rs.${totals.totalMrp}`);
  lines.push(`Partner B2B Total: Rs.${totals.totalRate}`);
  lines.push(`Partner Margin: Rs.${totals.totalMargin} (${totals.savingsPercent}%)`);
  return lines.join('\n');
}

export function buildWhatsAppEstimateUrl(
  items: DiagnosticItem[],
  model: RateModel,
  partnerName: string,
  patientLabel?: string,
  whatsappNumber?: string,
): string {
  const phone = normalizeWhatsappPhone(whatsappNumber);
  const message = buildWhatsAppEstimateMessage(items, model, partnerName, patientLabel);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
