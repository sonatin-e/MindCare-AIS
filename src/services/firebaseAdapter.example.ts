/**
 * MindCare Firebase Extensibility Blueprint
 * ----------------------------------------
 * MindCare routes all mood record reads and writes through the `MoodRepository`
 * interface in `src/services/moodRepository.ts`.
 *
 * To enable cloud persistence with Firebase Authentication + Cloud Firestore:
 * 1. Install `firebase`: `npm install firebase`
 * 2. Configure `VITE_FIREBASE_*` keys in `.env`
 * 3. Replace `ExpressMoodRepository` with a Firestore implementation like below:
 *
 * ```ts
 * import { initializeApp } from 'firebase/app';
 * import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
 * import {
 *   getFirestore,
 *   collection,
 *   addDoc,
 *   deleteDoc,
 *   doc,
 *   getDocs,
 *   orderBy,
 *   query,
 *   serverTimestamp,
 * } from 'firebase/firestore';
 * import type { CreateMoodInput, MoodEntry } from '../types/wellness';
 * import type { MoodRepository } from './moodRepository';
 *
 * const firebaseConfig = {
 *   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
 *   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
 *   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
 *   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
 *   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
 *   appId: import.meta.env.VITE_FIREBASE_APP_ID,
 * };
 *
 * const app = initializeApp(firebaseConfig);
 * export const auth = getAuth(app);
 * export const db = getFirestore(app, import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)');
 *
 * export class FirestoreMoodRepository implements MoodRepository {
 *   private getUid(): string {
 *     const uid = auth.currentUser?.uid;
 *     if (!uid) throw new Error('Sign in required to access cloud mood records.');
 *     return uid;
 *   }
 *
 *   async listEntries(): Promise<MoodEntry[]> {
 *     const uid = this.getUid();
 *     const q = query(
 *       collection(db, 'users', uid, 'moodEntries'),
 *       orderBy('createdAt', 'desc')
 *     );
 *     const snap = await getDocs(q);
 *     return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MoodEntry, 'id'>) }));
 *   }
 *
 *   async createEntry(input: CreateMoodInput): Promise<MoodEntry> {
 *     const uid = this.getUid();
 *     const createdAt = new Date().toISOString();
 *     const docRef = await addDoc(collection(db, 'users', uid, 'moodEntries'), {
 *       ...input,
 *       userId: uid,
 *       createdAt,
 *       serverCreatedAt: serverTimestamp(),
 *     });
 *     return { id: docRef.id, ...input, userId: uid, createdAt };
 *   }
 *
 *   async deleteEntry(id: string): Promise<void> {
 *     const uid = this.getUid();
 *     await deleteDoc(doc(db, 'users', uid, 'moodEntries', id));
 *   }
 * }
 * ```
 */

export interface FirebaseExtensionConfig {
  configured: boolean;
  projectId?: string;
}

export function getFirebaseExtensionStatus(): FirebaseExtensionConfig {
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  return {
    configured: Boolean(projectId && import.meta.env.VITE_FIREBASE_API_KEY),
    projectId: projectId || undefined,
  };
}
