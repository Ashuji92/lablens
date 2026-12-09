import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsvRows, parseDiagnosticCsv } from './csv';
import {
  buildWhatsAppBookingMessage,
  buildWhatsAppEstimateMessage,
  computeCartTotals,
  filterDiagnosticItems,
} from './calculator';
import {
  generateSixDigitOtp,
  hashPassword,
  hashSecret,
  signSessionToken,
  verifyPassword,
  verifySecret,
  verifySessionToken,
} from './authCrypto';
import { getBundledRates } from './defaultRates';

test('parseCsvRows preserves commas and escaped quotes inside quoted fields', () => {
  const csv = [
    'Package Name,MRP,B2B,Category,Sample Type,Preparation,Included Tests',
    '"Executive Panel",4299,1450,"Full Body","EDTA, Serum","10 hrs fasting","CBC, ""Lipid Profile"", LFT, KFT"',
  ].join('\n');

  const rows = parseCsvRows(csv);
  assert.equal(rows.length, 2);
  assert.equal(rows[1][0], 'Executive Panel');
  assert.equal(rows[1][4], 'EDTA, Serum');
  assert.equal(rows[1][6], 'CBC, "Lipid Profile", LFT, KFT');
});

test('parseDiagnosticCsv maps tests and packages schemas accurately', () => {
  const pkgCsv = [
    'Package Name,MRP,Offer Price,Category,Sample Type,Preparation,Included Tests',
    '"Diabetes Care",1650,849,"Diabetes","EDTA + Fluoride","8-10 hrs fasting","HbA1c, FBS, Lipid Profile"',
  ].join('\n');
  const pkgs = parseDiagnosticCsv(pkgCsv, 'package');
  assert.equal(pkgs.length, 1);
  assert.equal(pkgs[0].mrp, 1650);
  assert.equal(pkgs[0].rate, 849);
  assert.deepEqual(pkgs[0].includedTests, ['HbA1c', 'FBS', 'Lipid Profile']);

  const testCsv = [
    'Test Name,MRP,B2B,Category,Sample Type,Preparation',
    '"CBC",350,140,"Hematology","EDTA Blood","No fasting required"',
  ].join('\n');
  const tests = parseDiagnosticCsv(testCsv, 'test');
  assert.equal(tests.length, 1);
  assert.equal(tests[0].kind, 'test');
  assert.equal(tests[0].rate, 140);
});

test('computeCartTotals computes MRP, B2B total, margin, and savings percentage', () => {
  const doctorData = getBundledRates('doctor');
  const selected = [doctorData.tests[0], doctorData.packages[0]];
  const totals = computeCartTotals(selected);
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.totalMrp, selected[0].mrp + selected[1].mrp);
  assert.equal(totals.totalRate, selected[0].rate + selected[1].rate);
  assert.equal(totals.totalMargin, totals.totalMrp - totals.totalRate);
  assert.ok(totals.savingsPercent > 0);
});

test('filterDiagnosticItems searches across name, sample type, preparation, and included tests', () => {
  const customerData = getBundledRates('customer');
  const all = [...customerData.packages, ...customerData.tests];
  const edtaMatches = filterDiagnosticItems(all, 'EDTA', 'All');
  assert.ok(edtaMatches.length > 0);
  const includedMatch = filterDiagnosticItems(customerData.packages, 'Anti-TPO', 'All');
  assert.equal(includedMatch.length, 1);
  assert.match(includedMatch[0].name, /Thyroid/i);
});

test('WhatsApp message builders include key clinical booking and estimate details', () => {
  const bookingMsg = buildWhatsAppBookingMessage({
    patientName: 'Aarav Sharma',
    ageGender: '34 / M',
    phone: '9876543210',
    visitType: 'home',
    preferredDate: '2026-12-10',
    timeSlot: '07:00 AM - 08:00 AM',
    testsQuery: 'CBC, Thyroid Profile',
    address: '42 Green Park, Sector 4',
  });
  assert.match(bookingMsg, /Aarav Sharma/);
  assert.match(bookingMsg, /Home Sample Collection/);
  assert.match(bookingMsg, /42 Green Park/);

  const clinicData = getBundledRates('clinic');
  const estMsg = buildWhatsAppEstimateMessage(
    [clinicData.tests[0]],
    'clinic',
    'Apex Health Clinic',
    'OPD-102',
  );
  assert.match(estMsg, /Clinic Slab/);
  assert.match(estMsg, /Partner Margin/);
});

test('authCrypto hashes passwords, verifies OTPs, and signs/verifies session tokens', () => {
  const pwHash = hashPassword('SecurePass#2026');
  assert.equal(verifyPassword('SecurePass#2026', pwHash), true);
  assert.equal(verifyPassword('WrongPass', pwHash), false);

  const otp = generateSixDigitOtp();
  assert.match(otp, /^\d{6}$/);
  const otpHash = hashSecret(otp);
  assert.equal(verifySecret(otp, otpHash), true);
  assert.equal(verifySecret('000000', otpHash), false);

  const secret = 'test-hmac-secret-key';
  const token = signSessionToken(
    {
      uid: 'usr_1',
      email: 'dr.mehta@clinic.in',
      role: 'doctor',
      fullName: 'Dr. R. Mehta',
      clinicName: 'Mehta Diagnostics',
    },
    secret,
    60,
  );
  const claims = verifySessionToken(token, secret);
  assert.ok(claims);
  assert.equal(claims?.role, 'doctor');
  assert.equal(verifySessionToken(token, 'wrong-secret'), null);
});
