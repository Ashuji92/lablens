export type RateModel = 'customer' | 'doctor' | 'clinic';
export type PartnerRole = 'doctor' | 'clinic';
export type ItemKind = 'test' | 'package';

export interface DiagnosticItem {
  id: string;
  kind: ItemKind;
  name: string;
  mrp: number;
  rate: number; // Offer Price for 'customer', B2B rate for 'doctor' | 'clinic'
  category: string;
  sampleType: string;
  preparation: string;
  includedTests?: string[];
}

export interface RatesPayload {
  model: RateModel;
  source: 'google_sheets' | 'bundled_default';
  updatedAt: string;
  tests: DiagnosticItem[];
  packages: DiagnosticItem[];
}

export interface PartnerUser {
  id: string;
  fullName: string;
  clinicName: string | null;
  role: PartnerRole;
  email: string;
  phone: string;
  isVerified: boolean;
  authProvider?: 'email' | 'google';
}

export interface AuthSessionState {
  authenticated: boolean;
  user: PartnerUser | null;
  setupRequired: boolean;
  inviteConfigured: boolean;
  smtpConfigured: boolean;
  whatsappNumber: string;
}

export interface BookingFormValues {
  patientName: string;
  ageGender: string;
  phone: string;
  visitType: 'home' | 'lab';
  preferredDate: string;
  timeSlot: string;
  testsQuery: string;
  address: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  updatedAt: string;
  testQueryName: string;
  sampleType: string;
  fastingRule: string;
  turnaround: string;
  summary: string;
  sections: {
    heading: string;
    body: string[];
    bullets?: string[];
  }[];
  faqs: {
    q: string;
    a: string;
  }[];
}
