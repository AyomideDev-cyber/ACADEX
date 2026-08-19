export type UserRole = 'super_admin' | 'admin' | 'lecturer' | 'student';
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
  department?: string;
  faculty?: string;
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
