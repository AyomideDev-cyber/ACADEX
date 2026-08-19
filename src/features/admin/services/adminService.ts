import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '@/lib/firebase';
import type { User, UserRole, UserStatus } from '@/shared/types';

export type AdminResource = 'courses' | 'departments' | 'faculties' | 'results' | 'announcements' | 'semesters';

export interface AdminUserForm {
  displayName: string;
  email: string;
  role: Exclude<UserRole, 'super_admin'>;
  phone?: string;
  department?: string;
  faculty?: string;
}

export interface AdminRecord {
  id: string;
  [key: string]: unknown;
}

function toDate(value: unknown) {
  if (value instanceof Date) return value;
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') return value.toDate() as Date;
  if (typeof value === 'string') return new Date(value);
  return new Date();
}

export function normalizeUser(id: string, data: Record<string, unknown>): User {
  return {
    uid: String(data.uid ?? id),
    email: String(data.email ?? ''),
    displayName: String(data.displayName ?? data.name ?? 'Unnamed user'),
    role: String(data.role ?? 'student') as UserRole,
    phone: typeof data.phone === 'string' ? data.phone : undefined,
    department: typeof data.department === 'string' ? data.department : undefined,
    faculty: typeof data.faculty === 'string' ? data.faculty : undefined,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    lastLogin: data.lastLogin ? toDate(data.lastLogin) : undefined,
    status: String(data.status ?? 'active') as UserStatus,
  };
}

export async function logAdminAction(actorId: string, action: string, target: string, details: string) {
  await addDoc(collection(db, 'auditLogs'), {
    actorId,
    action,
    target,
    details,
    createdAt: serverTimestamp(),
  });
}

export async function fetchUsers(): Promise<User[]> {
  const snapshot = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map((userDoc) => normalizeUser(userDoc.id, userDoc.data()));
}

export async function createPortalUser(input: AdminUserForm) {
  const callable = httpsCallable<AdminUserForm, { uid: string; resetLink?: string }>(functions, 'createPortalUser');
  return (await callable(input)).data;
}

export async function inviteLecturer(input: Omit<AdminUserForm, 'role'>) {
  return createPortalUser({ ...input, role: 'lecturer' });
}

export async function updateUserProfile(uid: string, data: Partial<Pick<User, 'displayName' | 'phone' | 'department' | 'faculty' | 'role' | 'status'>>) {
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function setUserStatus(uid: string, status: UserStatus) {
  const callable = httpsCallable<{ uid: string; status: UserStatus }, { ok: true }>(functions, 'setPortalUserStatus');
  await callable({ uid, status });
}

export async function deletePortalUser(uid: string) {
  const callable = httpsCallable<{ uid: string }, { ok: true }>(functions, 'deletePortalUser');
  await callable({ uid });
}

export async function generatePasswordReset(uid: string) {
  const callable = httpsCallable<{ uid: string }, { resetLink: string }>(functions, 'generatePortalUserPasswordReset');
  return (await callable({ uid })).data.resetLink;
}

export async function fetchResource(resource: AdminResource): Promise<AdminRecord[]> {
  const snapshot = await getDocs(query(collection(db, resource), orderBy('createdAt', 'desc')));
  return snapshot.docs.map((recordDoc) => ({ id: recordDoc.id, ...recordDoc.data() }));
}

async function deactivateOtherActiveSemesters(exceptId?: string) {
  const activeSemesters = await getDocs(query(collection(db, 'semesters'), where('isActive', '==', true)));
  const batch = writeBatch(db);
  activeSemesters.docs
    .filter((semesterDoc) => semesterDoc.id !== exceptId)
    .forEach((semesterDoc) => {
      batch.update(semesterDoc.ref, {
        isActive: false,
        updatedAt: serverTimestamp(),
      });
    });
  await batch.commit();
}

export async function createResource(resource: AdminResource, data: Record<string, unknown>) {
  if ('name' in data && data.name) {
    const duplicate = await getDocs(query(collection(db, resource), where('name', '==', data.name)));
    if (!duplicate.empty) {
      throw new Error('A record with this name already exists.');
    }
  }

  if (resource === 'semesters' && data.isActive === true) {
    await deactivateOtherActiveSemesters();
  }

  await addDoc(collection(db, resource), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateResource(resource: AdminResource, id: string, data: Record<string, unknown>) {
  if (resource === 'semesters' && data.isActive === true) {
    await deactivateOtherActiveSemesters(id);
  }

  await updateDoc(doc(db, resource, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteResource(resource: AdminResource, id: string) {
  await deleteDoc(doc(db, resource, id));
}

export function exportCsv(filename: string, rows: Array<Record<string, unknown>>) {
  const headers = Array.from(rows.reduce<Set<string>>((acc, row) => {
    Object.keys(row).forEach((key) => acc.add(key));
    return acc;
  }, new Set<string>()));

  const csv = [
    headers,
    ...rows.map((row) => headers.map((header) => String(row[header] ?? ''))),
  ]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
