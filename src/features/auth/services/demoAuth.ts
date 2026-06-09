import type { User } from '@/shared/types';

interface DemoAccount {
  email: string;
  password: string;
  user: User;
}

const now = new Date();

export const demoAccounts: DemoAccount[] = [
  {
    email: 'admin@acadex.test',
    password: 'Admin@123',
    user: {
      uid: 'demo-admin-001',
      email: 'admin@acadex.test',
      displayName: 'School Administrator',
      role: 'admin',
      createdAt: now,
      updatedAt: now,
      lastLogin: now,
      status: 'active',
    },
  },
  {
    email: 'student@acadex.test',
    password: 'Student@123',
    user: {
      uid: 'demo-student-001',
      email: 'student@acadex.test',
      displayName: 'Demo Student',
      role: 'student',
      createdAt: now,
      updatedAt: now,
      lastLogin: now,
      status: 'active',
    },
  },
  {
    email: 'lecturer@acadex.test',
    password: 'Lecturer@123',
    user: {
      uid: 'demo-lecturer-001',
      email: 'lecturer@acadex.test',
      displayName: 'Dr. I. Bello',
      role: 'lecturer',
      createdAt: now,
      updatedAt: now,
      lastLogin: now,
      status: 'active',
    },
  },
];

export function signInWithDemoAccount(email: string, password: string): User | null {
  const normalizedEmail = email.trim().toLowerCase();

  return (
    demoAccounts.find(
      (account) => account.email === normalizedEmail && account.password === password,
    )?.user ?? null
  );
}
