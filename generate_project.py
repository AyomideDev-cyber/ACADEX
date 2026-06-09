#!/usr/bin/env python3
"""
Smart School Portal - Complete Source Code Generator
Generates the entire project structure and all source files
"""

import os
import json
from pathlib import Path

class ProjectGenerator:
    def __init__(self, base_path="."):
        self.base_path = Path(base_path)
        self.src_path = self.base_path / "src"
        
    def create_directories(self):
        """Create all necessary directories"""
        dirs = [
            "src/types",
            "src/config",
            "src/utils",
            "src/services",
            "src/stores",
            "src/hooks",
            "src/components/common",
            "src/components/auth",
            "src/components/dashboard",
            "src/components/students",
            "src/components/lecturers",
            "src/components/courses",
            "src/components/results",
            "src/components/attendance",
            "src/components/notifications",
            "src/components/payments",
            "src/components/admin",
            "src/pages/auth",
            "src/pages/dashboard",
            "src/pages/student",
            "src/pages/lecturer",
            "src/pages/admin",
            "public",
        ]
        
        for dir_path in dirs:
            (self.base_path / dir_path).mkdir(parents=True, exist_ok=True)
            print(f"✅ Created: {dir_path}")
    
    def create_file(self, path, content):
        """Create a file with given content"""
        file_path = self.base_path / path
        file_path.parent.mkdir(parents=True, exist_ok=True)
        file_path.write_text(content)
        print(f"✅ Created: {path}")
    
    def generate_types(self):
        """Generate all type definitions"""
        content = '''export type UserRole = 'super_admin' | 'admin' | 'lecturer' | 'student' | 'parent';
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
'''
        self.create_file("src/types/index.ts", content)
    
    def generate_config_files(self):
        """Generate configuration files"""
        
        # Firebase config
        firebase_config = '''import { initializeApp } from 'firebase/app';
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

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
'''
        self.create_file("src/config/firebase.config.ts", firebase_config)
        
        # Routes config
        routes_config = '''export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  STUDENT_HOME: '/student',
  STUDENT_COURSES: '/student/courses',
  STUDENT_RESULTS: '/student/results',
  STUDENT_ATTENDANCE: '/student/attendance',
  STUDENT_PAYMENTS: '/student/payments',
  STUDENT_PROFILE: '/student/profile',
  LECTURER_HOME: '/lecturer',
  LECTURER_COURSES: '/lecturer/courses',
  LECTURER_GRADES: '/lecturer/grades',
  LECTURER_ATTENDANCE: '/lecturer/attendance',
  LECTURER_PROFILE: '/lecturer/profile',
  ADMIN_HOME: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_COURSES: '/admin/courses',
  ADMIN_DEPARTMENTS: '/admin/departments',
  ADMIN_FACULTIES: '/admin/faculties',
  ADMIN_RESULTS: '/admin/results',
  ADMIN_PAYMENTS: '/admin/payments',
  ADMIN_ANNOUNCEMENTS: '/admin/announcements',
  ADMIN_SEMESTERS: '/admin/semesters',
  NOT_FOUND: '/404',
};
'''
        self.create_file("src/config/routes.config.ts", routes_config)
    
    def generate_stores(self):
        """Generate Zustand stores"""
        
        # Auth store
        auth_store = '''import { create } from 'zustand';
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
  hasRole: (role: UserRole) => get().user?.role === role,
  isAuthenticated: () => get().user !== null,
}));
'''
        self.create_file("src/stores/authStore.ts", auth_store)
        
        # UI store
        ui_store = '''import { create } from 'zustand';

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
'''
        self.create_file("src/stores/uiStore.ts", ui_store)
    
    def generate_app_tsx(self):
        """Generate App.tsx"""
        content = '''import { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { ROUTES } from './config/routes.config';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/dashboard/Dashboard';
import NotFound from './pages/NotFound';

function App() {
  const { user, loading, setLoading } = useAuthStore();

  useEffect(() => {
    // Firebase auth persistence will be wired here when real credentials/services are added.
    setLoading(false);
  }, [setLoading]);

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
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
        <Route path={ROUTES.DASHBOARD} element={user ? <Dashboard /> : <Navigate to={ROUTES.LOGIN} />} />
        <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
        <Route path="*" element={<Navigate to={ROUTES.NOT_FOUND} />} />
      </Routes>
    </Router>
  );
}

export default App;
'''
        self.create_file("src/App.tsx", content)

    def generate_index_css(self):
        """Generate global Tailwind styles"""
        content = '''@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';

body {
  @apply bg-white text-dark-900 dark:bg-dark-900 dark:text-white;
}

input,
textarea,
select {
  @apply rounded-lg border border-dark-200 px-3 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-dark-700 dark:bg-dark-800;
}

.btn {
  @apply inline-flex cursor-pointer items-center justify-center rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50;
}

.btn-primary {
  @apply bg-primary-600 px-4 py-2 text-white hover:bg-primary-700 active:bg-primary-800;
}

.card {
  @apply rounded-lg border border-dark-100 bg-white p-4 shadow-sm dark:border-dark-700 dark:bg-dark-800;
}
'''
        self.create_file("src/index.css", content)
    
    def generate_main_tsx(self):
        """Generate main.tsx"""
        content = '''import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
'''
        self.create_file("src/main.tsx", content)
    
    def generate_index_html(self):
        """Generate index.html"""
        content = '''<!doctype html>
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
'''
        self.create_file("index.html", content)
    
    def generate_pages(self):
        """Generate page components"""
        
        # Login page
        login_page = '''export default function Login() {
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
'''
        self.create_file("src/pages/auth/Login.tsx", login_page)
        
        # Register page
        register_page = '''export default function Register() {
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
'''
        self.create_file("src/pages/auth/Register.tsx", register_page)
        
        # Forgot password page
        forgot_page = '''export default function ForgotPassword() {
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
'''
        self.create_file("src/pages/auth/ForgotPassword.tsx", forgot_page)
        
        # Dashboard page
        dashboard_page = '''import { useAuthStore } from '../../stores/authStore';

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
'''
        self.create_file("src/pages/dashboard/Dashboard.tsx", dashboard_page)
        
        # NotFound page
        notfound_page = '''import { Link } from 'react-router-dom';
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
'''
        self.create_file("src/pages/NotFound.tsx", notfound_page)
    
    def generate_all(self):
        """Generate the entire project"""
        print("\n🚀 Generating Smart School Portal Project...\n")
        
        print("📁 Creating directories...")
        self.create_directories()
        
        print("\n📝 Creating configuration files...")
        self.generate_config_files()
        
        print("\n📊 Creating type definitions...")
        self.generate_types()
        
        print("\n🏪 Creating stores...")
        self.generate_stores()
        
        print("\n📄 Creating pages...")
        self.generate_pages()
        
        print("\n🎨 Creating main files...")
        self.generate_app_tsx()
        self.generate_main_tsx()
        self.generate_index_css()
        self.generate_index_html()
        
        print("\n" + "="*50)
        print("✅ PROJECT GENERATION COMPLETE!")
        print("="*50)
        print("\nNext steps:")
        print("1. npm install")
        print("2. Create .env.local with Firebase credentials")
        print("3. npm run dev")
        print("\n")

if __name__ == "__main__":
    generator = ProjectGenerator()
    generator.generate_all()
