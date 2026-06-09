#!/bin/bash
# Smart School Portal - Complete Setup Script
# This script generates the entire project structure and all source files

set -e

echo "=========================================="
echo "Smart School Portal - Setup"
echo "=========================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

BASE_DIR="${PWD}"
SRC_DIR="$BASE_DIR/src"

# Create directory structure
echo -e "${BLUE}Creating directory structure...${NC}"

mkdir -p "$SRC_DIR"/{types,config,utils,services,stores,hooks}
mkdir -p "$SRC_DIR"/components/{common,auth,dashboard,students,lecturers,courses,results,attendance,notifications,payments,admin}
mkdir -p "$SRC_DIR"/pages/{auth,dashboard,student,lecturer,admin}
mkdir -p public
mkdir -p .github/workflows

echo -e "${GREEN}✅ Directory structure created${NC}"

# Create empty __init__ files
touch "$SRC_DIR"/.gitkeep

echo -e "${BLUE}Creating source files...${NC}"

# Create index.css
cat > "$SRC_DIR/index.css" << 'EOF'
@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';

:root {
  --primary-50: #f0f9ff;
  --primary-500: #0ea5e9;
  --dark-900: #111827;
}

* {
  @apply transition-colors duration-200;
}

body {
  @apply bg-white dark:bg-dark-900 text-dark-900 dark:text-white;
}

::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  @apply bg-dark-100 dark:bg-dark-800;
}

::-webkit-scrollbar-thumb {
  @apply bg-dark-300 dark:bg-dark-600 rounded;
}

.btn {
  @apply inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 cursor-pointer disabled:opacity-50;
}

.btn-primary {
  @apply bg-primary-600 text-white hover:bg-primary-700 px-4 py-2;
}

.card {
  @apply bg-white dark:bg-dark-800 rounded-lg shadow-sm border border-dark-100 dark:border-dark-700 p-4;
}

.badge {
  @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium;
}

.badge-primary {
  @apply bg-primary-100 text-primary-800 dark:bg-primary-900;
}

.badge-success {
  @apply bg-green-100 text-green-800 dark:bg-green-900;
}

.badge-warning {
  @apply bg-yellow-100 text-yellow-800;
}

.badge-danger {
  @apply bg-red-100 text-red-800 dark:bg-red-900;
}

.skeleton {
  @apply animate-pulse bg-dark-200 dark:bg-dark-700;
}

@keyframes slideIn {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.animate-slide-in {
  animation: slideIn 0.3s ease-out;
}

.sr-only {
  @apply absolute w-1 h-1 p-0 -m-1 overflow-hidden clip border-0;
}

input, textarea, select {
  @apply rounded-lg border border-dark-200 dark:border-dark-700 px-3 py-2 dark:bg-dark-800;
}
EOF

echo -e "${GREEN}✅ Created index.css${NC}"

# Create main.tsx
cat > "$SRC_DIR/main.tsx" << 'EOF'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
EOF

echo -e "${GREEN}✅ Created main.tsx${NC}"

# Create types/index.ts
cat > "$SRC_DIR/types/index.ts" << 'EOF'
export type UserRole = 'super_admin' | 'admin' | 'lecturer' | 'student' | 'parent';
export type UserStatus = 'active' | 'suspended' | 'inactive';
export type Grade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'cancelled';
export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'announcement';
export type CourseCategory = 'core' | 'elective' | 'gst';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  status: UserStatus;
}

export interface StudentProfile {
  id: string;
  userId: string;
  matricNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  faculty: string;
  level: number;
  currentSemester: number;
  passportPhotoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LecturerProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  faculty: string;
  qualification: string;
  specialization: string;
  employeeId: string;
  courseIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  description?: string;
  creditUnit: number;
  level: number;
  semester: number;
  department: string;
  faculty: string;
  category: CourseCategory;
  lecturer: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Result {
  id: string;
  studentId: string;
  courseId: string;
  courseName: string;
  courseCode: string;
  creditUnit: number;
  caScore: number;
  examScore: number;
  totalScore: number;
  grade: Grade;
  gradePoint: number;
  semester: number;
  session: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

export interface Attendance {
  id: string;
  studentId: string;
  courseId: string;
  lecturerId: string;
  date: Date;
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks?: string;
}

export interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  amount: number;
  status: PaymentStatus;
  reference: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: Date;
}

export interface DashboardStats {
  totalStudents: number;
  totalLecturers: number;
  totalCourses: number;
  totalDepartments: number;
  pendingResults: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
EOF

echo -e "${GREEN}✅ Created types/index.ts${NC}"

# Create config/firebase.config.ts
cat > "$SRC_DIR/config/firebase.config.ts" << 'EOF'
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
EOF

echo -e "${GREEN}✅ Created config/firebase.config.ts${NC}"

# Create config/routes.config.ts
cat > "$SRC_DIR/config/routes.config.ts" << 'EOF'
export const ROUTES = {
  // Auth routes
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Dashboard routes
  DASHBOARD: '/dashboard',
  
  // Student routes
  STUDENT_HOME: '/student',
  STUDENT_COURSES: '/student/courses',
  STUDENT_RESULTS: '/student/results',
  STUDENT_ATTENDANCE: '/student/attendance',
  STUDENT_PAYMENTS: '/student/payments',
  STUDENT_PROFILE: '/student/profile',

  // Lecturer routes
  LECTURER_HOME: '/lecturer',
  LECTURER_COURSES: '/lecturer/courses',
  LECTURER_GRADES: '/lecturer/grades',
  LECTURER_ATTENDANCE: '/lecturer/attendance',
  LECTURER_PROFILE: '/lecturer/profile',

  // Admin routes
  ADMIN_HOME: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_COURSES: '/admin/courses',
  ADMIN_DEPARTMENTS: '/admin/departments',
  ADMIN_FACULTIES: '/admin/faculties',
  ADMIN_RESULTS: '/admin/results',
  ADMIN_PAYMENTS: '/admin/payments',
  ADMIN_ANNOUNCEMENTS: '/admin/announcements',
  ADMIN_SEMESTERS: '/admin/semesters',

  // Other
  NOT_FOUND: '/404',
};
EOF

echo -e "${GREEN}✅ Created config/routes.config.ts${NC}"

# Create stores/authStore.ts
cat > "$SRC_DIR/stores/authStore.ts" << 'EOF'
import { create } from 'zustand';
import { User, UserRole } from '../types';

interface AuthStore {
  user: User | null;
  loading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
  hasRole: (role: UserRole) => boolean;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  loading: true,
  error: null,

  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  logout: () => set({ user: null }),

  hasRole: (role: UserRole) => {
    const user = get().user;
    return user?.role === role;
  },

  isAuthenticated: () => {
    return get().user !== null;
  },
}));
EOF

echo -e "${GREEN}✅ Created stores/authStore.ts${NC}"

# Create stores/uiStore.ts
cat > "$SRC_DIR/stores/uiStore.ts" << 'EOF'
import { create } from 'zustand';

interface UIStore {
  sidebarOpen: boolean;
  darkMode: boolean;
  toast: { message: string; type: 'success' | 'error' | 'info' | 'warning' } | null;
  
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
  showToast: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  clearToast: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  darkMode: false,
  toast: null,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
  setDarkMode: (dark) => set({ darkMode: dark }),
  showToast: (message, type) => set({ toast: { message, type } }),
  clearToast: () => set({ toast: null }),
}));
EOF

echo -e "${GREEN}✅ Created stores/uiStore.ts${NC}"

# Create App.tsx
cat > "$SRC_DIR/App.tsx" << 'EOF'
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { ROUTES } from './config/routes.config';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/dashboard/Dashboard';
import NotFound from './pages/NotFound';

function App() {
  const { user, loading } = useAuthStore();

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      // TODO: Implement auth check from Firebase
    };
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-dark-900">
        <div className="text-center">
          <div className="inline-block w-12 h-12 rounded-full border-4 border-primary-200 border-t-primary-600 animate-spin"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />

        {/* Protected Routes */}
        <Route path={ROUTES.DASHBOARD} element={user ? <Dashboard /> : <Navigate to={ROUTES.LOGIN} />} />

        {/* Fallback */}
        <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
        <Route path="*" element={<Navigate to={ROUTES.NOT_FOUND} />} />
      </Routes>
    </Router>
  );
}

export default App;
EOF

echo -e "${GREEN}✅ Created App.tsx${NC}"

# Create pages/auth/Login.tsx
cat > "$SRC_DIR/pages/auth/Login.tsx" << 'EOF'
import React from 'react';

export default function Login() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2">Smart School</h1>
        <p className="text-gray-600 text-center mb-8">Management Portal</p>
        
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" placeholder="your@email.com" className="w-full px-4 py-2 border rounded-lg" />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" placeholder="••••••••" className="w-full px-4 py-2 border rounded-lg" />
          </div>

          <button type="submit" className="btn btn-primary w-full">Sign In</button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-4">
          Don't have an account? <a href="/register" className="text-primary-600 font-semibold">Sign up</a>
        </p>
      </div>
    </div>
  );
}
EOF

echo -e "${GREEN}✅ Created pages/auth/Login.tsx${NC}"

# Create pages/auth/Register.tsx
cat > "$SRC_DIR/pages/auth/Register.tsx" << 'EOF'
import React from 'react';

export default function Register() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2">Create Account</h1>
        
        <form className="space-y-4">
          <input type="text" placeholder="Full Name" className="w-full px-4 py-2 border rounded-lg" />
          <input type="email" placeholder="Email" className="w-full px-4 py-2 border rounded-lg" />
          <input type="password" placeholder="Password" className="w-full px-4 py-2 border rounded-lg" />
          <input type="password" placeholder="Confirm Password" className="w-full px-4 py-2 border rounded-lg" />

          <button type="submit" className="btn btn-primary w-full">Create Account</button>
        </form>
      </div>
    </div>
  );
}
EOF

echo -e "${GREEN}✅ Created pages/auth/Register.tsx${NC}"

# Create pages/auth/ForgotPassword.tsx
cat > "$SRC_DIR/pages/auth/ForgotPassword.tsx" << 'EOF'
import React from 'react';

export default function ForgotPassword() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2">Forgot Password?</h1>
        <p className="text-gray-600 text-center mb-8">Enter your email to reset your password</p>
        
        <form className="space-y-4">
          <input type="email" placeholder="your@email.com" className="w-full px-4 py-2 border rounded-lg" />
          <button type="submit" className="btn btn-primary w-full">Send Reset Link</button>
        </form>
      </div>
    </div>
  );
}
EOF

echo -e "${GREEN}✅ Created pages/auth/ForgotPassword.tsx${NC}"

# Create pages/dashboard/Dashboard.tsx
cat > "$SRC_DIR/pages/dashboard/Dashboard.tsx" << 'EOF'
import React from 'react';
import { useAuthStore } from '../../stores/authStore';

export default function Dashboard() {
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <nav className="bg-white dark:bg-dark-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold">Welcome, {user?.displayName}!</h1>
          <p className="text-gray-600 dark:text-gray-400">Role: {user?.role}</p>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Stats cards will go here */}
          <div className="card">
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Students</h3>
            <p className="text-3xl font-bold mt-2">0</p>
          </div>
          <div className="card">
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Lecturers</h3>
            <p className="text-3xl font-bold mt-2">0</p>
          </div>
          <div className="card">
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Courses</h3>
            <p className="text-3xl font-bold mt-2">0</p>
          </div>
          <div className="card">
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Pending Results</h3>
            <p className="text-3xl font-bold mt-2">0</p>
          </div>
        </div>
      </main>
    </div>
  );
}
EOF

echo -e "${GREEN}✅ Created pages/dashboard/Dashboard.tsx${NC}"

# Create pages/NotFound.tsx
cat > "$SRC_DIR/pages/NotFound.tsx" << 'EOF'
import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../config/routes.config';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-primary-600">404</h1>
        <p className="text-2xl font-semibold text-gray-800 dark:text-white mt-4">Page Not Found</p>
        <p className="text-gray-600 dark:text-gray-400 mt-2">The page you're looking for doesn't exist.</p>
        <Link to={ROUTES.DASHBOARD} className="btn btn-primary mt-8">
          Go Back Home
        </Link>
      </div>
    </div>
  );
}
EOF

echo -e "${GREEN}✅ Created pages/NotFound.tsx${NC}"

# Create index.html
cat > "index.html" << 'EOF'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Smart School Management Portal</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
EOF

echo -e "${GREEN}✅ Created index.html${NC}"

echo ""
echo -e "${GREEN}=========================================="
echo "✅ Setup Complete!"
echo "==========================================${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. npm install"
echo "2. Create .env.local with your Firebase credentials"
echo "3. npm run dev"
echo ""
echo -e "${BLUE}Available scripts:${NC}"
echo "- npm run dev       : Start development server"
echo "- npm run build     : Build for production"
echo "- npm run preview   : Preview production build"
echo "- npm run lint      : Run linter"
echo ""
