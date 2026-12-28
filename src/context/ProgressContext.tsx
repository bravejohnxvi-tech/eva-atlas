import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  isEmbeddedPreview,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import type { FirestoreRegion } from '../data/anatomyTypes';
import type { QuizMode } from '../data/skeletal/types';

export type BoneStudyStatus = 'studying' | 'mastered';

export interface BoneProgressRecord {
  boneId: string;
  region: FirestoreRegion;
  status: BoneStudyStatus;
  bookmarked: boolean;
  updatedAtMs: number;
}

export interface StudyNoteRecord {
  boneId: string;
  content: string;
  updatedAtMs: number;
}

export interface QuizAttemptRecord {
  id: string;
  mode: QuizMode;
  region: string;
  score: number;
  total: number;
  missedBoneIds: string[];
  createdAtMs: number;
}

export interface AuthNotice {
  message: string;
  standaloneUrl: string;
  showExternalLink: boolean;
}

interface ProgressContextValue {
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  authNotice: AuthNotice | null;
  clearAuthNotice: () => void;
  progressMap: Record<string, BoneProgressRecord>;
  notesMap: Record<string, StudyNoteRecord>;
  quizAttempts: QuizAttemptRecord[];
  masteredCount: number;
  studyingCount: number;
  bookmarkedCount: number;
  missedBoneIdsSet: Set<string>;
  signIn: () => Promise<User | null>;
  logout: () => Promise<void>;
  setBoneStatus: (boneId: string, region: FirestoreRegion, status: BoneStudyStatus) => Promise<boolean>;
  clearBoneProgress: (boneId: string) => Promise<boolean>;
  toggleBookmark: (boneId: string, region: FirestoreRegion) => Promise<boolean>;
  saveStudyNote: (boneId: string, content: string) => Promise<boolean>;
  deleteStudyNote: (boneId: string) => Promise<boolean>;
  saveQuizAttempt: (params: {
    mode: QuizMode;
    region: string;
    score: number;
    total: number;
    missedBoneIds: string[];
  }) => Promise<boolean>;
  deleteQuizAttempt: (attemptId: string) => Promise<boolean>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function toMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

const SLUG_REGEX = /^[a-z0-9-]{1,80}$/;

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authNotice, setAuthNotice] = useState<AuthNotice | null>(null);

  const [progressMap, setProgressMap] = useState<Record<string, BoneProgressRecord>>({});
  const [notesMap, setNotesMap] = useState<Record<string, StudyNoteRecord>>({});
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>([]);

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  useEffect(() => {
    let unsubProgress: Unsubscribe | null = null;
    let unsubNotes: Unsubscribe | null = null;
    let unsubQuizzes: Unsubscribe | null = null;

    const cleanupListeners = () => {
      unsubProgress?.();
      unsubNotes?.();
      unsubQuizzes?.();
      unsubProgress = null;
      unsubNotes = null;
      unsubQuizzes = null;
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanupListeners();
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setProgressMap({});
        setNotesMap({});
        setQuizAttempts([]);
        return;
      }

      setAuthNotice(null);

      const qProgress = query(
        collection(db, 'boneProgress'),
        where('ownerId', '==', nextUser.uid)
      );
      unsubProgress = onSnapshot(
        qProgress,
        (snap) => {
          const next: Record<string, BoneProgressRecord> = {};
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            const boneId = String(d.boneId ?? '');
            if (!boneId) return;
            next[boneId] = {
              boneId,
              region: d.region as FirestoreRegion,
              status: d.status === 'mastered' ? 'mastered' : 'studying',
              bookmarked: Boolean(d.bookmarked),
              updatedAtMs: toMillis(d.updatedAt),
            };
          });
          setProgressMap(next);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'boneProgress')
      );

      const qNotes = query(
        collection(db, 'studyNotes'),
        where('ownerId', '==', nextUser.uid)
      );
      unsubNotes = onSnapshot(
        qNotes,
        (snap) => {
          const next: Record<string, StudyNoteRecord> = {};
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            const boneId = String(d.boneId ?? '');
            if (!boneId) return;
            next[boneId] = {
              boneId,
              content: String(d.content ?? ''),
              updatedAtMs: toMillis(d.updatedAt),
            };
          });
          setNotesMap(next);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'studyNotes')
      );

      const qQuizzes = query(
        collection(db, 'quizAttempts'),
        where('ownerId', '==', nextUser.uid)
      );
      unsubQuizzes = onSnapshot(
        qQuizzes,
        (snap) => {
          const items: QuizAttemptRecord[] = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            items.push({
              id: docSnap.id,
              mode: d.mode as QuizMode,
              region: String(d.region ?? 'todo'),
              score: Number(d.score ?? 0),
              total: Number(d.total ?? 1),
              missedBoneIds: Array.isArray(d.missedBoneIds)
                ? d.missedBoneIds.map((id: unknown) => String(id)).slice(0, 50)
                : [],
              createdAtMs: toMillis(d.createdAt),
            });
          });
          items.sort((a, b) => b.createdAtMs - a.createdAtMs);
          setQuizAttempts(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'quizAttempts')
      );
    });

    return () => {
      cleanupListeners();
      unsubAuth();
    };
  }, []);

  const signIn = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthNotice(null);
    try {
      const res = await signInWithGoogle();
      if (res.user) {
        return res.user;
      }
      if (res.errorCode || res.needsExternalBrowser) {
        const msg =
          res.errorCode === 'auth/unauthorized-domain'
            ? 'Este dominio aún se está habilitando para iniciar sesión. Espera unos segundos y recarga, o abre la app en una pestaña nueva.'
            : res.errorCode === 'auth/popup-blocked'
              ? 'El navegador bloqueó la ventana de inicio de sesión. Puedes abrir EVA Atlas en una pestaña nueva para iniciar sesión.'
              : isEmbeddedPreview()
                ? 'La vista previa integrada puede restringir el inicio de sesión. Ábrelo en el navegador para conectar tu cuenta.'
                : 'No se completó el inicio de sesión. Intenta nuevamente o abre EVA Atlas en el navegador.';
        setAuthNotice({
          message: msg,
          standaloneUrl: res.standaloneUrl || getStandaloneUrl(),
          showExternalLink: Boolean(res.needsExternalBrowser),
        });
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const ensureUser = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    return await signIn();
  }, [signIn]);

  const logout = useCallback(async () => {
    await signOutUser();
  }, []);

  const setBoneStatus = useCallback(
    async (boneId: string, region: FirestoreRegion, status: BoneStudyStatus): Promise<boolean> => {
      const activeUser = await ensureUser();
      if (!activeUser) return false;
      const docId = `${activeUser.uid}__${boneId}`;
      const existing = progressMap[boneId];
      const ref = doc(db, 'boneProgress', docId);
      try {
        await setDoc(ref, {
          ownerId: activeUser.uid,
          boneId,
          region,
          status,
          bookmarked: existing?.bookmarked ?? false,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `boneProgress/${docId}`);
      }
    },
    [ensureUser, progressMap]
  );

  const clearBoneProgress = useCallback(
    async (boneId: string): Promise<boolean> => {
      const activeUser = auth.currentUser;
      if (!activeUser) return false;
      const docId = `${activeUser.uid}__${boneId}`;
      try {
        await deleteDoc(doc(db, 'boneProgress', docId));
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `boneProgress/${docId}`);
      }
    },
    []
  );

  const toggleBookmark = useCallback(
    async (boneId: string, region: FirestoreRegion): Promise<boolean> => {
      const activeUser = await ensureUser();
      if (!activeUser) return false;
      const docId = `${activeUser.uid}__${boneId}`;
      const existing = progressMap[boneId];
      const ref = doc(db, 'boneProgress', docId);
      try {
        await setDoc(ref, {
          ownerId: activeUser.uid,
          boneId,
          region,
          status: existing?.status ?? 'studying',
          bookmarked: !(existing?.bookmarked ?? false),
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `boneProgress/${docId}`);
      }
    },
    [ensureUser, progressMap]
  );

  const saveStudyNote = useCallback(
    async (boneId: string, content: string): Promise<boolean> => {
      const trimmed = content.trim().slice(0, 2000);
      const activeUser = await ensureUser();
      if (!activeUser) return false;
      const docId = `${activeUser.uid}__${boneId}`;
      if (!trimmed) {
        if (notesMap[boneId]) {
          try {
            await deleteDoc(doc(db, 'studyNotes', docId));
            return true;
          } catch (err) {
            handleFirestoreError(err, OperationType.DELETE, `studyNotes/${docId}`);
          }
        }
        return true;
      }
      try {
        await setDoc(doc(db, 'studyNotes', docId), {
          ownerId: activeUser.uid,
          boneId,
          content: trimmed,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `studyNotes/${docId}`);
      }
    },
    [ensureUser, notesMap]
  );

  const deleteStudyNote = useCallback(async (boneId: string): Promise<boolean> => {
    const activeUser = auth.currentUser;
    if (!activeUser) return false;
    const docId = `${activeUser.uid}__${boneId}`;
    try {
      await deleteDoc(doc(db, 'studyNotes', docId));
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `studyNotes/${docId}`);
    }
  }, []);

  const saveQuizAttempt = useCallback(
    async (params: {
      mode: QuizMode;
      region: string;
      score: number;
      total: number;
      missedBoneIds: string[];
    }): Promise<boolean> => {
      const activeUser = await ensureUser();
      if (!activeUser) return false;
      const safeTotal = Math.min(50, Math.max(1, Math.round(params.total)));
      const safeScore = Math.max(0, Math.min(safeTotal, Math.round(params.score)));
      const safeRegion = params.region.toLowerCase().replace(/[^a-z-]/g, '').slice(0, 40) || 'todo';
      const uniqueMissed = Array.from(new Set(params.missedBoneIds))
        .filter((id) => SLUG_REGEX.test(id))
        .slice(0, Math.max(0, safeTotal - safeScore));
      try {
        await addDoc(collection(db, 'quizAttempts'), {
          ownerId: activeUser.uid,
          mode: params.mode,
          region: safeRegion,
          score: safeScore,
          total: safeTotal,
          missedBoneIds: uniqueMissed,
          createdAt: serverTimestamp(),
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'quizAttempts');
      }
    },
    [ensureUser]
  );

  const deleteQuizAttempt = useCallback(async (attemptId: string): Promise<boolean> => {
    const activeUser = auth.currentUser;
    if (!activeUser) return false;
    try {
      await deleteDoc(doc(db, 'quizAttempts', attemptId));
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `quizAttempts/${attemptId}`);
    }
  }, []);

  const stats = useMemo(() => {
    let masteredCount = 0;
    let studyingCount = 0;
    let bookmarkedCount = 0;
    for (const rec of Object.values(progressMap)) {
      if (rec.status === 'mastered') masteredCount++;
      else studyingCount++;
      if (rec.bookmarked) bookmarkedCount++;
    }
    const missedBoneIdsSet = new Set<string>();
    for (const attempt of quizAttempts.slice(0, 15)) {
      for (const id of attempt.missedBoneIds) missedBoneIdsSet.add(id);
    }
    return { masteredCount, studyingCount, bookmarkedCount, missedBoneIdsSet };
  }, [progressMap, quizAttempts]);

  const value: ProgressContextValue = {
    user,
    authReady,
    authLoading,
    authNotice,
    clearAuthNotice,
    progressMap,
    notesMap,
    quizAttempts,
    masteredCount: stats.masteredCount,
    studyingCount: stats.studyingCount,
    bookmarkedCount: stats.bookmarkedCount,
    missedBoneIdsSet: stats.missedBoneIdsSet,
    signIn,
    logout,
    setBoneStatus,
    clearBoneProgress,
    toggleBookmark,
    saveStudyNote,
    deleteStudyNote,
    saveQuizAttempt,
    deleteQuizAttempt,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress debe usarse dentro de ProgressProvider');
  return ctx;
}
