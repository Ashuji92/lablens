import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { PartnerRole, RateModel } from '../types/lablens';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface FirestoreEstimateRecord {
  id: string;
  ownerId: string;
  model: RateModel;
  patientLabel: string;
  itemCount: number;
  totalMrp: number;
  totalB2b: number;
  margin: number;
  summaryText: string;
  createdAt?: unknown;
}

export async function syncPartnerProfileToFirestore(params: {
  uid: string;
  fullName: string;
  clinicName: string;
  role: PartnerRole;
  phone: string;
  email: string;
}): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid || currentUid !== params.uid || !auth.currentUser?.emailVerified) return;
  const path = `partners/${params.uid}`;
  try {
    await setDoc(
      doc(db, 'partners', params.uid),
      {
        uid: params.uid,
        fullName: params.fullName.slice(0, 100),
        clinicName: params.clinicName.slice(0, 140),
        role: params.role,
        phone: params.phone.slice(0, 20),
        email: params.email.slice(0, 160),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: false },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveEstimateToFirestore(params: {
  model: 'doctor' | 'clinic';
  patientLabel: string;
  itemCount: number;
  totalMrp: number;
  totalB2b: number;
  margin: number;
  summaryText: string;
}): Promise<string | null> {
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) return null;
  const path = `partners/${uid}/estimates`;
  try {
    const docRef = await addDoc(collection(db, 'partners', uid, 'estimates'), {
      ownerId: uid,
      model: params.model,
      patientLabel: params.patientLabel.slice(0, 100),
      itemCount: params.itemCount,
      totalMrp: params.totalMrp,
      totalB2b: params.totalB2b,
      margin: params.margin,
      summaryText: params.summaryText.slice(0, 2000),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadEstimatesFromFirestore(): Promise<FirestoreEstimateRecord[]> {
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) return [];
  const path = `partners/${uid}/estimates`;
  try {
    const q = query(
      collection(db, 'partners', uid, 'estimates'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(15),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<FirestoreEstimateRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteEstimateFromFirestore(estimateId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) return;
  const path = `partners/${uid}/estimates/${estimateId}`;
  try {
    await deleteDoc(doc(db, 'partners', uid, 'estimates', estimateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
