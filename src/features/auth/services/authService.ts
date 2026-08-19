import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { addDoc, collection, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { DEMO_ACCOUNTS } from '@/features/auth/data/demoAccounts';
import type { User, UserRole } from '@/shared/types';

export const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterInput {
  displayName: string;
  email: string;
  password: string;
}

export interface AuthResult {
  user: User;
  emailVerified: boolean;
}

function authErrorMessage(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : '';

  const messages: Record<string, string> = {
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/user-not-found': 'No account exists with this email.',
    'auth/wrong-password': 'Invalid email or password.',
    'auth/email-already-in-use': 'An account already exists with this email.',
    'auth/weak-password': 'Use a stronger password with at least 6 characters.',
    'auth/too-many-requests': 'Too many attempts. Please wait and try again.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
    'auth/multi-factor-auth-required': 'Multi-factor verification is required for this account.',
  };

  return messages[code] ?? 'Authentication failed. Please try again.';
}

export function getAuthErrorMessage(error: unknown) {
  return authErrorMessage(error);
}

export async function logAuthActivity(userId: string, title: string, description: string, type = 'system') {
  await addDoc(collection(db, 'activityLogs'), {
    userId,
    title,
    description,
    type,
    time: new Date().toLocaleString(),
    createdAt: serverTimestamp(),
  });
}

function mapFirestoreUser(firebaseUser: FirebaseUser, data: Record<string, unknown>): User {
  const now = new Date();

  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email ?? String(data.email ?? ''),
    displayName: String(data.displayName ?? firebaseUser.displayName ?? firebaseUser.email ?? 'Portal User'),
    role: String(data.role ?? 'student') as UserRole,
    avatar: typeof data.avatar === 'string' ? data.avatar : undefined,
    phone: typeof data.phone === 'string' ? data.phone : undefined,
    createdAt: data.createdAt instanceof Date ? data.createdAt : now,
    updatedAt: data.updatedAt instanceof Date ? data.updatedAt : now,
    lastLogin: now,
    status: String(data.status ?? 'active') as User['status'],
  };
}

export async function getOrCreateUserProfile(firebaseUser: FirebaseUser): Promise<User> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  let userSnap;
  try {
    userSnap = await getDoc(userRef);
  } catch (getErr) {
    console.warn('Unable to read user profile from Firestore:', getErr);
  }

  const demoAccount = DEMO_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === (firebaseUser.email ?? '').toLowerCase(),
  );

  if (!userSnap || !userSnap.exists()) {
    const role: UserRole = demoAccount ? demoAccount.role : 'student';
    const newUser = {
      uid: firebaseUser.uid,
      email: firebaseUser.email ?? '',
      displayName: demoAccount ? demoAccount.label : (firebaseUser.displayName ?? firebaseUser.email ?? 'Portal User'),
      role,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    };
    try {
      await setDoc(userRef, newUser);
    } catch (setErr) {
      console.warn('Unable to write user profile to Firestore:', setErr);
    }
    return mapFirestoreUser(firebaseUser, newUser);
  }

  const existingData = userSnap.data();

  if (demoAccount && existingData.role !== demoAccount.role) {
    try {
      await updateDoc(userRef, {
        role: demoAccount.role,
        displayName: demoAccount.label,
        lastLogin: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (updErr) {
      console.warn('Unable to update demo account role in Firestore:', updErr);
    }
    return mapFirestoreUser(firebaseUser, {
      ...existingData,
      role: demoAccount.role,
      displayName: demoAccount.label,
    });
  }

  try {
    await updateDoc(userRef, {
      lastLogin: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (updErr) {
    console.warn('Unable to update lastLogin in Firestore:', updErr);
  }

  return mapFirestoreUser(firebaseUser, existingData);
}

export async function loginWithEmailPassword({ email, password, rememberMe }: LoginCredentials): Promise<AuthResult> {
  try {
    await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);

    let credential;
    try {
      credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (signInErr) {
      const demoAccount = DEMO_ACCOUNTS.find(
        (acc) => acc.email.toLowerCase() === email.trim().toLowerCase() && acc.password === password,
      );
      if (demoAccount) {
        credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        throw signInErr;
      }
    }

    const user = await getOrCreateUserProfile(credential.user);
    await logAuthActivity(credential.user.uid, 'User signed in', `${user.displayName} signed in with email/password.`);

    const isDemo = DEMO_ACCOUNTS.some((acc) => acc.email.toLowerCase() === (credential.user.email ?? '').toLowerCase());
    return { user, emailVerified: credential.user.emailVerified || isDemo };
  } catch (error) {
    throw new Error(authErrorMessage(error));
  }
}

export async function registerWithEmailPassword(input: RegisterInput): Promise<AuthResult> {
  try {
    const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
    await setDoc(doc(db, 'users', credential.user.uid), {
      uid: credential.user.uid,
      email: credential.user.email,
      displayName: input.displayName,
      role: 'student',
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    });
    await sendEmailVerification(credential.user);
    await logAuthActivity(credential.user.uid, 'Account created', `${input.displayName} created a new account.`);
    const user = await getOrCreateUserProfile(credential.user);
    return { user, emailVerified: credential.user.emailVerified };
  } catch (error) {
    throw new Error(authErrorMessage(error));
  }
}

export async function resetPassword(email: string) {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (error) {
    throw new Error(authErrorMessage(error));
  }
}

export async function resendVerificationEmail() {
  if (!auth.currentUser) {
    throw new Error('Sign in before requesting verification.');
  }

  await sendEmailVerification(auth.currentUser);
}

export async function refreshEmailVerification() {
  if (!auth.currentUser) {
    return false;
  }

  await reload(auth.currentUser);
  return auth.currentUser.emailVerified;
}

export async function logoutFromFirebase() {
  if (auth.currentUser) {
    await logAuthActivity(auth.currentUser.uid, 'User signed out', 'User ended the current session.');
  }
  await signOut(auth);
}

export function subscribeToAuthState(callback: (result: AuthResult | null) => void) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    console.log("1. Auth state changed", firebaseUser);

    try {
      if (!firebaseUser) {
        console.log("2. No user");
        callback(null);
        return;
      }

      console.log("3. Fetching Firestore profile");

      const user = await getOrCreateUserProfile(firebaseUser);

      console.log("4. Firestore profile loaded", user);

      const isDemo = DEMO_ACCOUNTS.some((acc) => acc.email.toLowerCase() === (firebaseUser.email ?? '').toLowerCase());

      callback({
        user,
        emailVerified: firebaseUser.emailVerified || isDemo,
      });

      console.log("5. Callback completed");
    } catch (error) {
      console.error("AUTH ERROR:", error);
      callback(null);
    }
  });
}