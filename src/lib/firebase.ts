import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { GraduationProjectPlan, SchoolProjectDocument } from '../types/project';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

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

export function subscribeAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutTeacher(): Promise<void> {
  await signOut(auth);
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  return cleaned.length >= 3 ? cleaned : `proj_${Date.now()}`;
}

function clampString(val: string, min: number, max: number, fallback: string): string {
  const trimmed = (val || '').trim();
  if (trimmed.length < min) return fallback.slice(0, max);
  return trimmed.slice(0, max);
}

export async function publishProjectToLibrary(
  plan: GraduationProjectPlan,
  user: User
): Promise<string> {
  const docId = sanitizeId(plan.id || `proj_${Date.now()}`);
  const path = `schoolProjects/${docId}`;

  const safeGoals = [
    clampString(plan.goals[0] ?? '', 2, 400, 'تطوير مهارات التطبيق العملي'),
    clampString(plan.goals[1] ?? '', 2, 400, 'دمج مهارات موضوع الأساس في المشروع'),
    clampString(plan.goals[2] ?? '', 2, 400, 'تعزيز الجاهزية لسوق العمل الحقيقي'),
  ];

  const safePhases = [0, 1, 2, 3].map((idx) => {
    const p = plan.phases[idx];
    return {
      phaseNumber: idx + 1,
      title: clampString(p?.title ?? '', 2, 160, `المرحلة ${idx + 1}`),
      duration: clampString(p?.duration ?? '', 2, 80, 'أسبوعان'),
      deliverables: clampString(p?.deliverables ?? '', 2, 400, 'تنفيذ المهام المطلوبة وتوثيقها.'),
    };
  });

  const defaultKeys: Array<'practical' | 'theoretical' | 'creativity' | 'timeliness'> = [
    'practical',
    'theoretical',
    'creativity',
    'timeliness',
  ];
  const safeRubric = [0, 1, 2, 3].map((idx) => {
    const r = plan.rubric[idx];
    return {
      key: r?.key ?? defaultKeys[idx],
      label: clampString(r?.label ?? '', 2, 120, defaultKeys[idx]),
      weight: Number(r?.weight) || 25,
      description: clampString(r?.description ?? '', 2, 400, 'معيار التقييم المهني.'),
    };
  });

  const payload = {
    id: docId,
    authorUid: user.uid,
    authorName: clampString(user.displayName || user.email?.split('@')[0] || 'معلم عמל נצרת', 1, 120, 'معلم'),
    primaryTrack: plan.primaryTrack,
    secondaryTrack: plan.secondaryTrack || 'none',
    coreSubject: plan.coreSubject || 'none',
    level: plan.level,
    outputLanguage: plan.outputLanguage,
    title: clampString(plan.title, 3, 220, 'مشروع تخرج مهني'),
    summary: clampString(plan.summary, 10, 2000, 'فكرة مشروع تخرج عملي لطلاب مدرسة عמל נצרת.'),
    goals: safeGoals,
    vocationalStudentRole: clampString(plan.vocationalStudentRole, 5, 2000, 'تنفيذ الجانب العملي للمشروع.'),
    coreTeacherIntegration: clampString(plan.coreTeacherIntegration, 5, 2000, 'دمج موضوع الأساس والتوثيق.'),
    phases: safePhases,
    rubric: safeRubric,
    isPublic: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'schoolProjects', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeSchoolLibrary(
  isAuthenticated: boolean,
  onData: (projects: SchoolProjectDocument[]) => void,
  onError: (err: Error) => void
) {
  if (!isAuthenticated) {
    onData([]);
    return () => {};
  }

  const collectionPath = 'schoolProjects';
  const q = query(
    collection(db, collectionPath),
    where('isPublic', '==', true),
    orderBy('updatedAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SchoolProjectDocument[] = snapshot.docs.map((d) => d.data() as SchoolProjectDocument);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, collectionPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function fetchSchoolLibraryOnce(): Promise<SchoolProjectDocument[]> {
  if (!auth.currentUser) return [];
  const collectionPath = 'schoolProjects';
  try {
    const q = query(
      collection(db, collectionPath),
      where('isPublic', '==', true),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SchoolProjectDocument);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function deleteLibraryProject(projectId: string): Promise<void> {
  const path = `schoolProjects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'schoolProjects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
