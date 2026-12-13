import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  collection,
  getDocs,
  onSnapshot,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with explicit firestoreDatabaseId
export const db =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);

export const auth = getAuth(app);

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
  path: string | null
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
testConnection();

export const isFirebaseAvailable = () => {
  return !!db && !!firebaseConfig.projectId;
};

export const subscribeToAuthReady = (
  callback: (state: { authReady: boolean; user: User | null }) => void
) => {
  return onAuthStateChanged(auth, (user) => {
    callback({ authReady: true, user });
  });
};

function sanitizeId(raw: unknown, fallback: string): string {
  const cleaned = String(raw || fallback)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 128);
  return cleaned.length > 0 ? cleaned : fallback;
}

function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) {
      out[k] = v.map((item) =>
        item && typeof item === 'object' && !Array.isArray(item)
          ? stripUndefined(item)
          : item
      );
    } else if (v && typeof v === 'object' && !(v instanceof Date)) {
      out[k] = stripUndefined(v);
    } else {
      out[k] = v;
    }
  }
  return out as T;
}

const ALLOWED_FIELDS: Record<string, string[]> = {
  alvys_estimates: [
    'id', 'ownerId', 'quoteNumber', 'customerName', 'customerEmail', 'customerPhone',
    'originCity', 'originState', 'originZip', 'destCity', 'destState', 'destZip',
    'equipmentType', 'loadedMiles', 'deadheadMiles', 'totalMiles', 'ratePerMile',
    'linehaulTotal', 'baseLinehaul', 'fuelSurchargePerMile', 'fuelSurchargeTotal',
    'accessorials', 'totalQuoteAmount', 'targetMarginPct', 'estimatedDriverPay',
    'estimatedNetProfit', 'pickupDate', 'deliveryDate', 'commodity', 'weightLbs',
    'specialInstructions', 'status', 'notes', 'expiresAt'
  ],
  alvys_invoices: [
    'id', 'ownerId', 'invoiceNumber', 'projectId', 'loadNumber', 'customerName',
    'customerEmail', 'billingAddress', 'paymentTerms', 'issueDate', 'dueDate',
    'lineItems', 'subtotal', 'taxRate', 'taxAmount', 'totalAmount', 'amountPaid',
    'balanceDue', 'status', 'attachedDocIds', 'approvalNotes', 'reviewedBy',
    'reviewedAt', 'factoringBatchNumber', 'factoringStatus', 'correctionsLog'
  ],
  alvys_projects: [
    'id', 'ownerId', 'code', 'loadNumber', 'customerName', 'customerCode',
    'originCity', 'originState', 'originAddress', 'destCity', 'destState', 'destAddress',
    'status', 'driverName', 'driverPhone', 'truckId', 'trailerId', 'pickupDate',
    'deliveryDate', 'estimatedRevenue', 'linehaulPay', 'fuelSurcharge',
    'equipmentType', 'reeferSetpoint', 'progress', 'commodities', 'commodity',
    'weightLbs', 'documentsCount', 'associatedInvoiceId', 'telemetry',
    'tripStops', 'tasks', 'comments', 'activeCollaboratorIds', 'lastUpdated',
    'detentionClaimAmount', 'trackingUrl', 'googleCalendarPickupEventId',
    'googleCalendarPickupLink', 'googleCalendarDeliveryEventId',
    'googleCalendarDeliveryLink', 'lastCalendarSyncedAt'
  ],
  alvys_drivers: [
    'id', 'ownerId', 'name', 'role', 'phone', 'email', 'cdlNumber', 'cdlState',
    'truckNumber', 'trailerNumber', 'assignedTruckNumber', 'assignedTrailerNumber',
    'equipmentType', 'status', 'currentLocation', 'hOSRemainingHours',
    'medicalCardExpiry', 'hireDate', 'avatarBg', 'pinCode', 'payModel',
    'totalMilesDriven', 'lifetimeLoadsCount', 'lifetimeEarnings', 'endorsements',
    'preferredLanes', 'driverNotes', 'vaultDocuments', 'settlements',
    'emergencyContactName', 'emergencyContactPhone'
  ],
  system_configs: [
    'id', 'ownerId', 'companyName', 'dbaName', 'dotNumber', 'mcNumber', 'taxId',
    'email', 'phone', 'address', 'city', 'state', 'zip', 'factoringCompanyName',
    'factoringCompany', 'factoringRemitAddress', 'factoringBankName',
    'factoringRoutingNumber', 'factoringAccountNumber', 'factoringNoticeOfAssignment',
    'defaultPaymentTerms', 'defaultRatePerMileFloor', 'driverId', 'name', 'role',
    'truckNumber', 'claimedAt'
  ],
};

function sanitizePayload(
  collectionName: string,
  docId: string,
  data: Record<string, any>,
  uid: string
): Record<string, any> {
  const allowed = ALLOWED_FIELDS[collectionName] || Object.keys(data);
  const cleaned = stripUndefined(data);
  const result: Record<string, any> = {};

  for (const key of allowed) {
    if (key in cleaned) {
      result[key] = cleaned[key];
    }
  }

  result.id = docId;
  result.ownerId = uid;

  // Enforce required baseline defaults & schema bounds per collection
  if (collectionName === 'alvys_estimates') {
    result.quoteNumber = String(result.quoteNumber || docId).slice(0, 64);
    result.customerName = String(result.customerName || 'Freight Broker').slice(0, 120);
    result.totalQuoteAmount = Math.max(0, Number(result.totalQuoteAmount || 0));
    result.status = result.status || 'draft';
    if (Array.isArray(result.accessorials)) result.accessorials = result.accessorials.slice(0, 20);
    if (typeof result.notes === 'string') result.notes = result.notes.slice(0, 1000);
    if (typeof result.specialInstructions === 'string') {
      result.specialInstructions = result.specialInstructions.slice(0, 500);
    }
  } else if (collectionName === 'alvys_invoices') {
    result.invoiceNumber = String(result.invoiceNumber || docId).slice(0, 64);
    result.projectId = sanitizeId(result.projectId, 'prj-unassigned');
    result.loadNumber = String(result.loadNumber || docId).slice(0, 64);
    result.customerName = String(result.customerName || 'Freight Customer').slice(0, 120);
    result.totalAmount = Math.max(0, Number(result.totalAmount || 0));
    result.status = result.status || 'draft';
    if (Array.isArray(result.lineItems)) result.lineItems = result.lineItems.slice(0, 50);
    if (Array.isArray(result.attachedDocIds)) result.attachedDocIds = result.attachedDocIds.slice(0, 20);
    if (Array.isArray(result.correctionsLog)) result.correctionsLog = result.correctionsLog.slice(0, 50);
  } else if (collectionName === 'alvys_projects') {
    result.code = String(result.code || docId).slice(0, 64);
    result.loadNumber = String(result.loadNumber || docId).slice(0, 64);
    result.customerName = String(result.customerName || 'Freight Customer').slice(0, 120);
    result.estimatedRevenue = Math.max(0, Number(result.estimatedRevenue || 0));
    result.status = result.status || 'booked';
    if (Array.isArray(result.tripStops)) result.tripStops = result.tripStops.slice(0, 20);
    if (Array.isArray(result.tasks)) result.tasks = result.tasks.slice(0, 50);
    if (Array.isArray(result.comments)) result.comments = result.comments.slice(0, 50);
    if (Array.isArray(result.activeCollaboratorIds)) {
      result.activeCollaboratorIds = result.activeCollaboratorIds.slice(0, 20);
    }
  } else if (collectionName === 'alvys_drivers') {
    result.name = String(result.name || 'Fleet Driver').slice(0, 120);
    result.status = result.status || 'available';
    if (Array.isArray(result.endorsements)) result.endorsements = result.endorsements.slice(0, 15);
    if (Array.isArray(result.preferredLanes)) result.preferredLanes = result.preferredLanes.slice(0, 20);
    if (Array.isArray(result.driverNotes)) result.driverNotes = result.driverNotes.slice(0, 50);
    if (Array.isArray(result.vaultDocuments)) result.vaultDocuments = result.vaultDocuments.slice(0, 50);
    if (Array.isArray(result.settlements)) result.settlements = result.settlements.slice(0, 50);
  }

  return result;
}

/**
 * Generic helper to save or update a document in Firestore
 */
export async function saveDocumentToFirestore<T extends { id: string }>(
  collectionName: string,
  data: T
): Promise<boolean> {
  const user = auth.currentUser;
  if (!isFirebaseAvailable() || !user || !user.emailVerified) return false;

  const docId = sanitizeId(data.id, `doc-${Date.now()}`);
  const path = `${collectionName}/${docId}`;

  try {
    const docRef = doc(db, collectionName, docId);
    const existingSnap = await getDoc(docRef);
    const payload = sanitizePayload(collectionName, docId, data as Record<string, any>, user.uid);

    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      await setDoc(docRef, {
        ...payload,
        ownerId: existingData.ownerId || user.uid,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Generic helper to delete a document from Firestore
 */
export async function deleteDocumentFromFirestore(
  collectionName: string,
  id: string
): Promise<boolean> {
  const user = auth.currentUser;
  if (!isFirebaseAvailable() || !user || !user.emailVerified) return false;

  const docId = sanitizeId(id, '');
  if (!docId) return false;
  const path = `${collectionName}/${docId}`;

  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Load documents from a Firestore collection scoped to the authenticated owner
 */
export async function loadCollectionFromFirestore<T>(collectionName: string): Promise<T[]> {
  const user = auth.currentUser;
  if (!isFirebaseAvailable() || !user) return [];

  try {
    const q = query(
      collection(db, collectionName),
      where('ownerId', '==', user.uid),
      limit(50)
    );
    const querySnapshot = await getDocs(q);
    const items: T[] = [];
    querySnapshot.forEach((docSnap) => {
      items.push(docSnap.data() as T);
    });
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionName);
  }
}

/**
 * Subscribe to real-time updates for a collection (requires authenticated user)
 */
export function subscribeToCollection<T>(
  collectionName: string,
  onData: (items: T[]) => void,
  uid?: string
) {
  const activeUid = uid || auth.currentUser?.uid;
  if (!isFirebaseAvailable() || !activeUid) return () => {};

  const q = query(
    collection(db, collectionName),
    where('ownerId', '==', activeUid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: T[] = [];
      snapshot.forEach((docSnap) => {
        items.push(docSnap.data() as T);
      });
      if (items.length > 0) {
        onData(items);
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, collectionName);
    }
  );
}

/**
 * Save singleton configuration (e.g. Company Profile) scoped to the authenticated user
 */
export async function saveSingletonToFirestore<T extends Record<string, any>>(
  docId: string,
  data: T
): Promise<boolean> {
  const user = auth.currentUser;
  if (!isFirebaseAvailable() || !user || !user.emailVerified) return false;

  const scopedId = sanitizeId(`${user.uid}_${docId}`, `cfg-${user.uid}`);
  const path = `system_configs/${scopedId}`;

  try {
    const docRef = doc(db, 'system_configs', scopedId);
    const existingSnap = await getDoc(docRef);
    const payload = sanitizePayload('system_configs', scopedId, data, user.uid);

    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      await setDoc(docRef, {
        ...payload,
        ownerId: existingData.ownerId || user.uid,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Load singleton configuration scoped to the authenticated user
 */
export async function loadSingletonFromFirestore<T>(docId: string): Promise<T | null> {
  const user = auth.currentUser;
  if (!isFirebaseAvailable() || !user) return null;

  const scopedId = sanitizeId(`${user.uid}_${docId}`, `cfg-${user.uid}`);
  const path = `system_configs/${scopedId}`;

  try {
    const docRef = doc(db, 'system_configs', scopedId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as T;
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}
