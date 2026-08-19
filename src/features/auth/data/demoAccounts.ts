export type DemoAccount = {
  label: string;
  email: string;
  password: string;
  role: 'super_admin' | 'admin' | 'lecturer' | 'student';
};

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    label: 'Super Admin',
    email: 'superadmin@acadex.test',
    password: 'SuperAdmin@123',
    role: 'super_admin',
  },
  {
    label: 'Admin',
    email: 'admin@acadex.test',
    password: 'Admin@123',
    role: 'admin',
  },
  {
    label: 'Lecturer',
    email: 'lecturer@acadex.test',
    password: 'Lecturer@123',
    role: 'lecturer',
  },
  {
    label: 'Student',
    email: 'student@acadex.test',
    password: 'Student@123',
    role: 'student',
  },
];
