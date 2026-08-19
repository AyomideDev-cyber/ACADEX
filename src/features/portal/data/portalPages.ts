import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileCheck2,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  LibraryBig,
  Megaphone,
  School,
  UserCircle,
  Users,
} from 'lucide-react';
import { ROUTES } from '@/app/router/routes.config';

export interface PortalMetric {
  label: string;
  value: string;
  note: string;
}

export interface PortalTable {
  columns: string[];
  rows: string[][];
}

export interface PortalPageConfig {
  title: string;
  eyebrow: string;
  description: string;
  icon: LucideIcon;
  metrics: PortalMetric[];
  table: PortalTable;
  actions: string[];
}

export const adminNav = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Students', to: ROUTES.ADMIN_STUDENTS, icon: GraduationCap },
  { label: 'Users', to: ROUTES.ADMIN_USERS, icon: Users },
  { label: 'Courses', to: ROUTES.ADMIN_COURSES, icon: BookOpen },
  { label: 'Departments', to: ROUTES.ADMIN_DEPARTMENTS, icon: Building2 },
  { label: 'Faculties', to: ROUTES.ADMIN_FACULTIES, icon: School },
  { label: 'Results', to: ROUTES.ADMIN_RESULTS, icon: ClipboardList },
  { label: 'Payments', to: ROUTES.ADMIN_PAYMENTS, icon: CreditCard },
  { label: 'Invoices', to: ROUTES.ADMIN_INVOICES, icon: FileCheck2 },
  { label: 'Receipts', to: ROUTES.ADMIN_RECEIPTS, icon: ClipboardCheck },
  { label: 'Transactions', to: ROUTES.ADMIN_TRANSACTIONS, icon: Landmark },
  { label: 'Announcements', to: ROUTES.ADMIN_ANNOUNCEMENTS, icon: Megaphone },
  { label: 'Semesters', to: ROUTES.ADMIN_SEMESTERS, icon: CalendarDays },
  { label: 'Audit Logs', to: ROUTES.ADMIN_AUDIT_LOGS, icon: ClipboardList },
];

export const studentNav = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Pay Fees', to: ROUTES.STUDENT_PAY_FEES, icon: CreditCard },
  { label: 'Courses', to: ROUTES.STUDENT_COURSES, icon: BookOpen },
  { label: 'Results', to: ROUTES.STUDENT_RESULTS, icon: FileCheck2 },
  { label: 'Attendance', to: ROUTES.STUDENT_ATTENDANCE, icon: ClipboardCheck },
  { label: 'Payments', to: ROUTES.STUDENT_PAYMENTS, icon: CreditCard },
  { label: 'Profile', to: ROUTES.STUDENT_PROFILE, icon: UserCircle },
];

export const lecturerNav = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Courses', to: ROUTES.LECTURER_COURSES, icon: BookOpen },
  { label: 'Grades', to: ROUTES.LECTURER_GRADES, icon: ClipboardList },
  { label: 'Attendance', to: ROUTES.LECTURER_ATTENDANCE, icon: ClipboardCheck },
  { label: 'Profile', to: ROUTES.LECTURER_PROFILE, icon: UserCircle },
];

export const adminPages: Record<string, PortalPageConfig> = {
  students: {
    title: 'Students',
    eyebrow: 'Admin',
    description: 'Manage student records, matric numbers, departments, guardians, levels, and academic status.',
    icon: GraduationCap,
    metrics: [
      { label: 'Total students', value: '1,248', note: 'Active records' },
      { label: 'New admissions', value: '84', note: 'This term' },
      { label: 'Pending clearance', value: '31', note: 'Needs admin review' },
    ],
    actions: ['Add student', 'Import students', 'Export register'],
    table: {
      columns: ['Student', 'Matric No', 'Department', 'Status'],
      rows: [
        ['Amina Yusuf', 'ACX/23/0412', 'Computer Science', 'Active'],
        ['Daniel Okoro', 'ACX/22/0188', 'Accounting', 'Active'],
        ['Grace Nwankwo', 'ACX/23/0571', 'Mass Communication', 'Pending'],
        ['Samuel Musa', 'ACX/21/0094', 'Business Admin', 'Active'],
      ],
    },
  },
  users: {
    title: 'User Management',
    eyebrow: 'Admin',
    description: 'Create, review, and manage staff, student, and parent accounts.',
    icon: Users,
    metrics: [
      { label: 'Active users', value: '1,329', note: 'Across all roles' },
      { label: 'Pending approvals', value: '12', note: 'Needs verification' },
      { label: 'Suspended', value: '4', note: 'Policy review' },
    ],
    actions: ['Add user', 'Invite lecturer', 'Export users'],
    table: {
      columns: ['Name', 'Role', 'Status', 'Last Login'],
      rows: [
        ['School Administrator', 'Admin', 'Active', 'Today'],
        ['Dr. I. Bello', 'Lecturer', 'Active', 'Yesterday'],
        ['Amina Yusuf', 'Student', 'Active', 'Today'],
        ['Parent Account', 'Parent', 'Pending', 'Never'],
      ],
    },
  },
  courses: {
    title: 'Course Management',
    eyebrow: 'Academics',
    description: 'Maintain courses, credit units, departments, assigned lecturers, and levels.',
    icon: LibraryBig,
    metrics: [
      { label: 'Courses', value: '142', note: 'This session' },
      { label: 'Assigned', value: '128', note: 'With lecturers' },
      { label: 'Unassigned', value: '14', note: 'Action needed' },
    ],
    actions: ['Create course', 'Assign lecturer', 'Import courses'],
    table: {
      columns: ['Course Code', 'Title', 'Level', 'Lecturer'],
      rows: [
        ['CSC 212', 'Database Systems', 'ND II', 'Dr. I. Bello'],
        ['MTH 203', 'Linear Algebra', 'ND II', 'Mrs. K. Ade'],
        ['ACC 101', 'Financial Accounting', 'ND I', 'Mr. D. Okafor'],
        ['GST 111', 'Communication Skills', 'ND I', 'Unassigned'],
      ],
    },
  },
  departments: {
    title: 'Departments',
    eyebrow: 'Structure',
    description: 'Organize academic departments and map them to faculties and programmes.',
    icon: Building2,
    metrics: [
      { label: 'Departments', value: '18', note: 'Active' },
      { label: 'Programmes', value: '31', note: 'ND and HND' },
      { label: 'HODs', value: '16', note: '2 vacant' },
    ],
    actions: ['Add department', 'Assign HOD', 'View programmes'],
    table: {
      columns: ['Department', 'Faculty', 'HOD', 'Students'],
      rows: [
        ['Computer Science', 'Applied Sciences', 'Dr. I. Bello', '286'],
        ['Accountancy', 'Management Sciences', 'Mrs. E. John', '214'],
        ['Mass Communication', 'Communication', 'Mr. T. Musa', '172'],
        ['Business Administration', 'Management Sciences', 'Vacant', '198'],
      ],
    },
  },
  faculties: {
    title: 'Faculties',
    eyebrow: 'Structure',
    description: 'Manage faculties, deans, departments, and academic ownership.',
    icon: School,
    metrics: [
      { label: 'Faculties', value: '6', note: 'Configured' },
      { label: 'Departments', value: '18', note: 'Mapped' },
      { label: 'Deans', value: '6', note: 'Assigned' },
    ],
    actions: ['Add faculty', 'Assign dean', 'View departments'],
    table: {
      columns: ['Faculty', 'Dean', 'Departments', 'Students'],
      rows: [
        ['Applied Sciences', 'Prof. A. Sani', '5', '421'],
        ['Management Sciences', 'Dr. R. Adeyemi', '4', '387'],
        ['Communication', 'Dr. B. Obi', '3', '219'],
        ['Engineering', 'Prof. C. Musa', '6', '221'],
      ],
    },
  },
  results: {
    title: 'Results Approval',
    eyebrow: 'Assessment',
    description: 'Review lecturer submissions, approve scores, and prepare result publication.',
    icon: ClipboardList,
    metrics: [
      { label: 'Pending', value: '19', note: 'Awaiting admin approval' },
      { label: 'Approved', value: '86', note: 'This semester' },
      { label: 'Rejected', value: '3', note: 'Corrections required' },
    ],
    actions: ['Approve batch', 'Request correction', 'Publish results'],
    table: {
      columns: ['Course', 'Lecturer', 'Students', 'Status'],
      rows: [
        ['CSC 212', 'Dr. I. Bello', '64', 'Pending'],
        ['MTH 203', 'Mrs. K. Ade', '58', 'Approved'],
        ['ACC 101', 'Mr. D. Okafor', '71', 'Correction'],
        ['GST 111', 'Mr. T. Musa', '120', 'Pending'],
      ],
    },
  },
  payments: {
    title: 'Payments',
    eyebrow: 'Finance',
    description: 'Track school fees, invoices, receipts, and outstanding balances.',
    icon: CreditCard,
    metrics: [
      { label: 'Collected', value: 'NGN 42.8m', note: 'Current session' },
      { label: 'Outstanding', value: 'NGN 6.1m', note: '112 students' },
      { label: 'Receipts', value: '914', note: 'Generated' },
    ],
    actions: ['Create invoice', 'Record payment', 'Export report'],
    table: {
      columns: ['Student', 'Reference', 'Amount', 'Status'],
      rows: [
        ['Amina Yusuf', 'ACX-FEE-1021', 'NGN 85,000', 'Paid'],
        ['Daniel Okoro', 'ACX-FEE-1022', 'NGN 45,000', 'Partial'],
        ['Grace Nwankwo', 'ACX-FEE-1023', 'NGN 0', 'Pending'],
        ['Samuel Musa', 'ACX-FEE-1024', 'NGN 85,000', 'Paid'],
      ],
    },
  },
  invoices: {
    title: 'Invoices',
    eyebrow: 'Finance',
    description: 'Generate, review, and track student invoices for fees, levies, and services.',
    icon: FileCheck2,
    metrics: [
      { label: 'Open invoices', value: '112', note: 'Awaiting payment' },
      { label: 'Paid invoices', value: '914', note: 'Current session' },
      { label: 'Overdue', value: '27', note: 'Follow-up required' },
    ],
    actions: ['Create invoice', 'Send reminders', 'Export invoices'],
    table: {
      columns: ['Invoice', 'Student', 'Amount', 'Due Date'],
      rows: [
        ['INV-2026-1021', 'Amina Yusuf', 'NGN 85,000', 'Paid'],
        ['INV-2026-1022', 'Daniel Okoro', 'NGN 45,000', '28 Jun 2026'],
        ['INV-2026-1023', 'Grace Nwankwo', 'NGN 85,000', 'Overdue'],
        ['INV-2026-1024', 'Samuel Musa', 'NGN 85,000', 'Paid'],
      ],
    },
  },
  receipts: {
    title: 'Receipts',
    eyebrow: 'Finance',
    description: 'View generated receipts, verify payment references, and reissue student receipts.',
    icon: ClipboardCheck,
    metrics: [
      { label: 'Generated', value: '914', note: 'This session' },
      { label: 'Verified', value: '901', note: 'Matched transactions' },
      { label: 'Reissued', value: '13', note: 'Student requests' },
    ],
    actions: ['Find receipt', 'Reissue receipt', 'Export receipts'],
    table: {
      columns: ['Receipt No', 'Student', 'Amount', 'Method'],
      rows: [
        ['RCT-2026-2210', 'Amina Yusuf', 'NGN 85,000', 'Bank transfer'],
        ['RCT-2026-2211', 'Daniel Okoro', 'NGN 45,000', 'Card'],
        ['RCT-2026-2212', 'Samuel Musa', 'NGN 85,000', 'Cash deposit'],
        ['RCT-2026-2213', 'Ifeoma Ali', 'NGN 70,000', 'Bank transfer'],
      ],
    },
  },
  transactions: {
    title: 'Transactions',
    eyebrow: 'Finance',
    description: 'Monitor all payment attempts, successful collections, failed transactions, and references.',
    icon: Landmark,
    metrics: [
      { label: 'Successful', value: '1,026', note: 'Current session' },
      { label: 'Failed', value: '18', note: 'Gateway declined' },
      { label: 'Manual entries', value: '42', note: 'Bursary posted' },
    ],
    actions: ['Reconcile', 'Record manual payment', 'Export ledger'],
    table: {
      columns: ['Reference', 'Student', 'Amount', 'Status'],
      rows: [
        ['TXN-9K21A', 'Amina Yusuf', 'NGN 85,000', 'Successful'],
        ['TXN-8H17Q', 'Daniel Okoro', 'NGN 45,000', 'Successful'],
        ['TXN-7P03M', 'Grace Nwankwo', 'NGN 85,000', 'Failed'],
        ['TXN-6B44C', 'Samuel Musa', 'NGN 85,000', 'Successful'],
      ],
    },
  },
  announcements: {
    title: 'Announcements',
    eyebrow: 'Communication',
    description: 'Publish notices to students, lecturers, parents, and school administrators.',
    icon: Bell,
    metrics: [
      { label: 'Published', value: '28', note: 'This term' },
      { label: 'Drafts', value: '4', note: 'Awaiting review' },
      { label: 'Urgent', value: '2', note: 'Pinned notices' },
    ],
    actions: ['New announcement', 'Schedule post', 'View drafts'],
    table: {
      columns: ['Title', 'Audience', 'Priority', 'Status'],
      rows: [
        ['Exam timetable released', 'Students', 'High', 'Published'],
        ['Staff meeting', 'Lecturers', 'Medium', 'Scheduled'],
        ['Fee deadline reminder', 'Students', 'High', 'Draft'],
        ['Portal maintenance', 'All users', 'Low', 'Published'],
      ],
    },
  },
  semesters: {
    title: 'Semesters and Sessions',
    eyebrow: 'Calendar',
    description: 'Configure academic sessions, active semesters, dates, and registration windows.',
    icon: CalendarDays,
    metrics: [
      { label: 'Active session', value: '2025/2026', note: 'First semester' },
      { label: 'Open windows', value: '3', note: 'Registration, fees, results' },
      { label: 'Upcoming', value: '12 Jun', note: 'Exam start date' },
    ],
    actions: ['Create session', 'Set active semester', 'Update dates'],
    table: {
      columns: ['Session', 'Semester', 'Start Date', 'Status'],
      rows: [
        ['2025/2026', 'First', '12 Jan 2026', 'Active'],
        ['2025/2026', 'Second', '20 Jul 2026', 'Scheduled'],
        ['2024/2025', 'Second', '15 Jul 2025', 'Closed'],
        ['2024/2025', 'First', '10 Jan 2025', 'Closed'],
      ],
    },
  },
};

export const studentPages: Record<string, PortalPageConfig> = {
  courses: {
    title: 'My Courses',
    eyebrow: 'Student',
    description: 'View registered courses, credit units, lecturers, and course status.',
    icon: BookOpen,
    metrics: [
      { label: 'Registered', value: '8', note: '18 credit units' },
      { label: 'Compulsory', value: '6', note: 'Core courses' },
      { label: 'Electives', value: '2', note: 'Selected' },
    ],
    actions: ['Register course', 'Download form', 'View timetable'],
    table: {
      columns: ['Course', 'Title', 'Units', 'Lecturer'],
      rows: [
        ['CSC 212', 'Database Systems', '3', 'Dr. I. Bello'],
        ['MTH 203', 'Linear Algebra', '2', 'Mrs. K. Ade'],
        ['GST 211', 'Entrepreneurship', '2', 'Mr. T. Musa'],
        ['CSC 224', 'Web Development', '3', 'Mrs. J. Peter'],
      ],
    },
  },
  results: {
    title: 'My Results',
    eyebrow: 'Student',
    description: 'Track approved grades, GPA, CGPA, and academic standing.',
    icon: FileCheck2,
    metrics: [
      { label: 'Current GPA', value: '4.28', note: 'Last semester' },
      { label: 'CGPA', value: '4.12', note: 'Cumulative' },
      { label: 'Carryovers', value: '0', note: 'Good standing' },
    ],
    actions: ['Download result slip', 'View transcript', 'Report issue'],
    table: {
      columns: ['Course', 'Score', 'Grade', 'Status'],
      rows: [
        ['CSC 212', '78', 'A', 'Approved'],
        ['MTH 203', '66', 'B', 'Approved'],
        ['GST 211', '72', 'A', 'Approved'],
        ['CSC 224', '-', '-', 'Pending'],
      ],
    },
  },
  attendance: {
    title: 'Attendance',
    eyebrow: 'Student',
    description: 'Monitor class attendance percentages and daily attendance records.',
    icon: ClipboardCheck,
    metrics: [
      { label: 'Overall', value: '92%', note: 'This semester' },
      { label: 'Classes attended', value: '74', note: 'Out of 80' },
      { label: 'At risk', value: '0', note: 'All clear' },
    ],
    actions: ['View report', 'Download summary', 'Contact adviser'],
    table: {
      columns: ['Course', 'Attendance', 'Last Class', 'Status'],
      rows: [
        ['CSC 212', '94%', 'Present', 'Good'],
        ['MTH 203', '88%', 'Present', 'Good'],
        ['GST 211', '96%', 'Present', 'Excellent'],
        ['CSC 224', '90%', 'Absent', 'Good'],
      ],
    },
  },
  payments: {
    title: 'My Payments',
    eyebrow: 'Student',
    description: 'Check fee invoices, receipts, and clearance status.',
    icon: CreditCard,
    metrics: [
      { label: 'Balance', value: 'NGN 0', note: 'Cleared' },
      { label: 'Paid', value: 'NGN 85,000', note: 'This session' },
      { label: 'Receipts', value: '2', note: 'Available' },
    ],
    actions: ['Download receipt', 'View invoice', 'Payment history'],
    table: {
      columns: ['Reference', 'Purpose', 'Amount', 'Status'],
      rows: [
        ['ACX-FEE-1021', 'School fees', 'NGN 70,000', 'Paid'],
        ['ACX-DEV-0217', 'Development levy', 'NGN 15,000', 'Paid'],
        ['ACX-LIB-0308', 'Library fee', 'NGN 0', 'Waived'],
        ['ACX-MED-0442', 'Medical fee', 'NGN 0', 'Included'],
      ],
    },
  },
  profile: {
    title: 'My Profile',
    eyebrow: 'Student',
    description: 'Review personal, academic, and guardian information on record.',
    icon: UserCircle,
    metrics: [
      { label: 'Level', value: 'ND II', note: 'Computer Science' },
      { label: 'Matric No', value: 'ACX/23/0412', note: 'Active' },
      { label: 'Clearance', value: 'Complete', note: 'No pending item' },
    ],
    actions: ['Edit contact', 'Upload photo', 'View documents'],
    table: {
      columns: ['Field', 'Information', 'Status', 'Updated'],
      rows: [
        ['Email', 'student@acadex.test', 'Verified', 'Today'],
        ['Phone', '+234 800 000 0000', 'Verified', 'May 2026'],
        ['Guardian', 'Mrs. Yusuf', 'Complete', 'May 2026'],
        ['Department', 'Computer Science', 'Locked', 'Admission'],
      ],
    },
  },
};

export const lecturerPages: Record<string, PortalPageConfig> = {
  courses: {
    title: 'Assigned Courses',
    eyebrow: 'Lecturer',
    description: 'Manage assigned courses, class lists, and course activities.',
    icon: BookOpen,
    metrics: [
      { label: 'Assigned', value: '5', note: 'This semester' },
      { label: 'Students', value: '286', note: 'Across courses' },
      { label: 'Materials', value: '12', note: 'Uploaded' },
    ],
    actions: ['Upload material', 'View class list', 'Create activity'],
    table: {
      columns: ['Course', 'Level', 'Students', 'Status'],
      rows: [
        ['CSC 212', 'ND II', '64', 'Active'],
        ['CSC 224', 'ND II', '58', 'Active'],
        ['CSC 111', 'ND I', '72', 'Active'],
        ['CSC 312', 'HND I', '41', 'Scheduled'],
      ],
    },
  },
  grades: {
    title: 'Grade Entry',
    eyebrow: 'Lecturer',
    description: 'Enter CA and exam scores, review totals, and submit results for approval.',
    icon: ClipboardList,
    metrics: [
      { label: 'Pending entry', value: '2', note: 'Course sheets' },
      { label: 'Submitted', value: '3', note: 'Awaiting approval' },
      { label: 'Approved', value: '1', note: 'Published' },
    ],
    actions: ['Enter scores', 'Submit results', 'Download sheet'],
    table: {
      columns: ['Course', 'CA Status', 'Exam Status', 'Approval'],
      rows: [
        ['CSC 212', 'Complete', 'Complete', 'Pending'],
        ['CSC 224', 'In progress', 'Not started', 'Draft'],
        ['CSC 111', 'Complete', 'Complete', 'Approved'],
        ['CSC 312', 'Not started', 'Not started', 'Draft'],
      ],
    },
  },
  attendance: {
    title: 'Attendance Marking',
    eyebrow: 'Lecturer',
    description: 'Mark attendance, generate QR sessions, and review attendance reports.',
    icon: ClipboardCheck,
    metrics: [
      { label: 'Today classes', value: '3', note: 'Two marked' },
      { label: 'Average attendance', value: '89%', note: 'This week' },
      { label: 'Reports', value: '5', note: 'Ready' },
    ],
    actions: ['Mark attendance', 'Generate QR', 'View report'],
    table: {
      columns: ['Course', 'Date', 'Present', 'Status'],
      rows: [
        ['CSC 212', 'Today', '58/64', 'Marked'],
        ['CSC 224', 'Today', 'Pending', 'Open'],
        ['CSC 111', 'Yesterday', '68/72', 'Marked'],
        ['CSC 312', 'Tomorrow', '-', 'Scheduled'],
      ],
    },
  },
  profile: {
    title: 'Lecturer Profile',
    eyebrow: 'Lecturer',
    description: 'Manage staff information, specialization, and assigned academic duties.',
    icon: UserCircle,
    metrics: [
      { label: 'Employee ID', value: 'ACX/STF/021', note: 'Active' },
      { label: 'Department', value: 'CSC', note: 'Computer Science' },
      { label: 'Courses', value: '5', note: 'Assigned' },
    ],
    actions: ['Edit contact', 'Upload document', 'View workload'],
    table: {
      columns: ['Field', 'Information', 'Status', 'Updated'],
      rows: [
        ['Email', 'lecturer@acadex.test', 'Verified', 'Today'],
        ['Qualification', 'MSc Computer Science', 'Complete', 'May 2026'],
        ['Specialization', 'Databases', 'Complete', 'May 2026'],
        ['Office', 'Science Block 2', 'Active', 'May 2026'],
      ],
    },
  },
};

export const homePages = {
  admin: {
    title: 'Admin Home',
    eyebrow: 'Admin',
    description: 'A quick operational view of users, academic setup, approvals, and finance.',
    icon: Landmark,
    metrics: adminPages.users.metrics,
    actions: ['Open dashboard', 'Review approvals', 'Create notice'],
    table: adminPages.results.table,
  },
  student: {
    title: 'Student Home',
    eyebrow: 'Student',
    description: 'A summary of courses, attendance, fees, and academic standing.',
    icon: GraduationCap,
    metrics: studentPages.courses.metrics,
    actions: ['View courses', 'Check results', 'Download receipt'],
    table: studentPages.courses.table,
  },
  lecturer: {
    title: 'Lecturer Home',
    eyebrow: 'Lecturer',
    description: 'A teaching workspace for courses, attendance, and result submission.',
    icon: BookOpen,
    metrics: lecturerPages.courses.metrics,
    actions: ['Open courses', 'Mark attendance', 'Enter grades'],
    table: lecturerPages.courses.table,
  },
};
