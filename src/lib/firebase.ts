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
  getDoc,
  getDocFromServer,
  collection,
  query,
  where,
  limit,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  onSnapshot,
  Timestamp,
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

function buildSanitizedFields(plan: GraduationProjectPlan, user: User, docId: string, isPublic: boolean) {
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

  return {
    id: docId,
    authorUid: user.uid,
    authorName: clampString(
      user.displayName || user.email?.split('@')[0] || 'معلم عמל נצרת',
      1,
      120,
      'معلم'
    ),
    primaryTrack: plan.primaryTrack,
    secondaryTrack: plan.secondaryTrack || 'none',
    coreSubject: plan.coreSubject || 'none',
    level: plan.level,
    outputLanguage: plan.outputLanguage,
    title: clampString(plan.title, 3, 220, 'مشروع تخرج مهني'),
    summary: clampString(plan.summary, 10, 2000, 'فكرة مشروع تخرج عملي لطلاب مدرسة عמל נצרת.'),
    goals: safeGoals,
    vocationalStudentRole: clampString(
      plan.vocationalStudentRole,
      5,
      2000,
      'تنفيذ الجانب العملي للمشروع.'
    ),
    coreTeacherIntegration: clampString(
      plan.coreTeacherIntegration,
      5,
      2000,
      'دمج موضوع الأساس والتوثيق.'
    ),
    phases: safePhases,
    rubric: safeRubric,
    isPublic,
  };
}

function getTimestampMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'seconds' in ts) {
    return Number((ts as { seconds: number }).seconds) * 1000;
  }
  return 0;
}

export async function publishProjectToLibrary(
  plan: GraduationProjectPlan,
  user: User
): Promise<string> {
  let docId = sanitizeId(plan.id || `proj_${Date.now()}`);
  let docRef = doc(db, 'schoolProjects', docId);

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      if (existingData?.authorUid === user.uid) {
        const fields = buildSanitizedFields(plan, user, docId, true);
        await updateDoc(docRef, {
          title: fields.title,
          summary: fields.summary,
          goals: fields.goals,
          vocationalStudentRole: fields.vocationalStudentRole,
          coreTeacherIntegration: fields.coreTeacherIntegration,
          phases: fields.phases,
          rubric: fields.rubric,
          primaryTrack: fields.primaryTrack,
          secondaryTrack: fields.secondaryTrack,
          coreSubject: fields.coreSubject,
          level: fields.level,
          outputLanguage: fields.outputLanguage,
          isPublic: true,
          updatedAt: serverTimestamp(),
        });
        return docId;
      } else {
        // Clone under a fresh project ID owned by the current teacher
        docId = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        docRef = doc(db, 'schoolProjects', docId);
      }
    }

    const fields = buildSanitizedFields(plan, user, docId, true);
    await setDoc(docRef, {
      ...fields,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `schoolProjects/${docId}`);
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
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SchoolProjectDocument[] = snapshot.docs
        .map((d) => d.data() as SchoolProjectDocument)
        .sort((a, b) => getTimestampMillis(b.updatedAt) - getTimestampMillis(a.updatedAt));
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
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as SchoolProjectDocument)
      .sort((a, b) => getTimestampMillis(b.updatedAt) - getTimestampMillis(a.updatedAt));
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

export async function saveCloudDraft(
  plan: GraduationProjectPlan,
  user: User
): Promise<string> {
  const docId = sanitizeId(plan.id || `proj_${Date.now()}`);
  const path = `users/${user.uid}/drafts/${docId}`;
  const docRef = doc(db, 'users', user.uid, 'drafts', docId);

  try {
    const existingSnap = await getDoc(docRef);
    const fields = buildSanitizedFields(plan, user, docId, false);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        title: fields.title,
        summary: fields.summary,
        goals: fields.goals,
        vocationalStudentRole: fields.vocationalStudentRole,
        coreTeacherIntegration: fields.coreTeacherIntegration,
        phases: fields.phases,
        rubric: fields.rubric,
        primaryTrack: fields.primaryTrack,
        secondaryTrack: fields.secondaryTrack,
        coreSubject: fields.coreSubject,
        level: fields.level,
        outputLanguage: fields.outputLanguage,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCloudDrafts(
  userUid: string | null,
  onData: (drafts: GraduationProjectPlan[]) => void,
  onError: (err: Error) => void
) {
  if (!userUid) {
    onData([]);
    return () => {};
  }

  const collectionPath = `users/${userUid}/drafts`;
  const q = query(
    collection(db, 'users', userUid, 'drafts'),
    where('authorUid', '==', userUid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: GraduationProjectPlan[] = snapshot.docs
        .map((d) => {
          const data = d.data() as SchoolProjectDocument;
          const ms = getTimestampMillis(data.updatedAt);
          return {
            id: data.id,
            primaryTrack: data.primaryTrack,
            secondaryTrack: data.secondaryTrack,
            coreSubject: data.coreSubject,
            level: data.level,
            outputLanguage: data.outputLanguage,
            title: data.title,
            summary: data.summary,
            goals: data.goals,
            vocationalStudentRole: data.vocationalStudentRole,
            coreTeacherIntegration: data.coreTeacherIntegration,
            phases: data.phases,
            rubric: data.rubric,
            followUpQuestion:
              data.outputLanguage === 'he'
                ? 'האם תרצה להתאים את רמת הקושי, להוזיל עלויות או להוסיף פרטים נוספים?'
                : 'هل تود تعديل مستوى الصعوبة، تقليل التكلفة، أو إضافة تفاصيل أخرى؟',
            updatedAtIso: ms ? new Date(ms).toISOString() : undefined,
          };
        })
        .sort((a, b) => (b.updatedAtIso || '').localeCompare(a.updatedAtIso || ''));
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

export async function deleteCloudDraft(userUid: string, projectId: string): Promise<void> {
  const path = `users/${userUid}/drafts/${projectId}`;
  try {
    await deleteDoc(doc(db, 'users', userUid, 'drafts', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
