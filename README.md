 # Smart School Management Portal

A production-ready, full-stack school ERP system built with React, Vite, and Firebase.

## 📋 Quick Setup Guide

### Prerequisites
- Node.js 18+ and npm/yarn
- Firebase project created
- Git

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env.local
# Update .env.local with your Firebase credentials

# 3. Start development server
npm run dev

# 4. Build for production
npm run build

# 5. Preview production build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/           # Reusable React components
│   ├── common/          # Navbar, Sidebar, Layout, etc.
│   ├── auth/            # Authentication components
│   ├── dashboard/       # Dashboard components
│   ├── students/        # Student module components
│   ├── lecturers/       # Lecturer module components
│   ├── courses/         # Course management components
│   ├── results/         # Results & GPA components
│   ├── attendance/      # Attendance components
│   ├── notifications/   # Notification components
│   ├── payments/        # Payment & fees components
│   └── admin/           # Admin management components
├── pages/               # Page components
│   ├── auth/           # Login, Register, ForgotPassword
│   ├── dashboard/      # Role-based dashboards
│   ├── student/        # Student pages
│   ├── lecturer/       # Lecturer pages
│   ├── admin/          # Admin pages
│   └── NotFound.tsx    # 404 page
├── hooks/              # Custom React hooks
├── stores/             # Zustand stores
├── services/           # Firebase & API services
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
├── config/             # Configuration files
├── App.tsx             # Main App component
├── main.tsx            # Entry point
└── index.css           # Global styles
```

## 🔐 Features

### Authentication
- Email/Password authentication with Firebase
- Role-based authorization (Super Admin, Admin, Lecturer, Student, Parent)
- Protected routes
- Session persistence
- Forgot password & reset functionality

### Admin Dashboard
- User management (create, edit, delete, suspend)
- Department & Faculty management
- Course management
- Semester/Session management
- Announcements & notifications
- System analytics & reports

### Student Module
- Personal dashboard with KPIs
- Course registration & management
- View timetable
- Check results & GPA/CGPA
- Download result slips (PDF)
- Attendance tracking
- Fee information & payment history
- Profile management

### Lecturer Module
- Lecturer dashboard
- Assigned courses display
- Student list per course
- Grade entry & result approval
- Attendance management
- Course material upload
- Performance analytics

### Course Management
- CRUD operations for courses
- Assign lecturers to courses
- Department mapping
- Prerequisites management
- Credit unit configuration

### Results & GPA System
- Automatic GPA/CGPA calculation
- Grade point system (A-F)
- Result approval workflow
- Transcript generation
- Academic standing determination
- Carryover tracking

### Attendance System
- Lecturer marks attendance
- QR code attendance option
- Attendance reports & analytics
- Attendance percentage calculation

### Notifications & Communication
- In-app notifications
- Announcement board
- Message center
- Email notifications (integration-ready)

### Payments & Fees
- Invoice generation
- Payment tracking
- Receipt generation
- Outstanding balance calculation
- Payment gateway integration-ready (Flutterwave/Paystack)

### File Management
- Profile picture uploads
- Course material storage
- PDF generation (result slips, transcripts)
- Document management

## 🛠 Technology Stack

| Category | Technology |
|----------|------------|
| Frontend | React 18 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router v6 |
| State Management | Zustand |
| Forms | React Hook Form + Zod |
| UI Animations | Framer Motion |
| Charts | Recharts |
| Backend | Firebase |
| Database | Firestore |
| Authentication | Firebase Auth |
| Storage | Firebase Storage |
| Hosting | Firebase Hosting |

## 📊 Database Schema (Firestore Collections)

### users
- uid (doc ID)
- email, displayName, role, avatar, status
- createdAt, updatedAt, lastLogin

### students
- id (doc ID)
- userId, matricNumber, firstName, lastName
- email, phone, dateOfBirth, gender
- department, faculty, level
- guardianName, guardianPhone

### lecturers
- id (doc ID)
- userId, firstName, lastName
- email, phone, department
- qualification, specialization, employeeId
- courseIds []

### courses
- id (doc ID)
- code, title, description
- creditUnit, level, semester
- department, faculty, lecturer
- category (core/elective/gst)

### results
- id (doc ID)
- studentId, courseId, courseName
- caScore, examScore, totalScore
- grade, gradePoint, gpa
- semester, session, status

### attendance
- id (doc ID)
- studentId, courseId, lecturerId
- date, status (present/absent/late/excused)

### payments
- id (doc ID)
- studentId, amount, status
- reference, transactionId, method

### announcements
- id (doc ID)
- title, content, postedBy
- targetRole, priority, createdAt

### notifications
- id (doc ID)
- userId, title, message
- type, read, createdAt

### departments
- id (doc ID)
- name, code, faculty, hod
- courses []

### faculties
- id (doc ID)
- name, code, dean
- departments []

### semesters
- id (doc ID)
- name, number, session
- startDate, endDate, isActive

### sessions
- id (doc ID)
- year, startDate, endDate, isActive

## 🔒 Security

- Firebase Security Rules for Firestore
- Role-based access control (RBAC)
- Input validation & sanitization
- Protected API routes
- Secure file uploads
- Environment variables for sensitive data

## 📈 Performance Features

- Code splitting & lazy loading
- Optimized Firebase queries
- Custom hooks for state management
- Reusable component system
- Image optimization
- CSS-in-JS with Tailwind CSS

## 🚀 Deployment

### Firebase Hosting

```bash
# 1. Install Firebase CLI
npm install -g firebase-tools

# 2. Login to Firebase
firebase login

# 3. Initialize Firebase
firebase init hosting

# 4. Build the project
npm run build

# 5. Deploy
firebase deploy
```

## 📝 Environment Variables

Create `.env.local` file with:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_APP_NAME="Smart School Portal"
VITE_APP_URL=http://localhost:3000
```

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

## 📚 Documentation

For detailed documentation on:
- Firebase setup
- Firestore security rules
- API endpoints
- Component usage
- Custom hooks

See the `/docs` folder.

## 👥 User Roles

### Super Admin
- Full system control
- User management
- System configuration
- Advanced analytics

### School Admin
- Dashboard with KPIs
- User management (lecturers, students)
- Academic structure management
- Fee management

### Lecturer
- Course management
- Grade entry
- Attendance management
- Student interaction

### Student
- Personal dashboard
- Course registration
- Results & GPA tracking
- Fee information

### Parent (Optional)
- Child's academic progress
- Attendance overview
- Fee status

## 🎨 UI/UX Features

- Responsive design (mobile/tablet/desktop)
- Dark/Light mode support
- Smooth animations with Framer Motion
- Loading skeletons
- Toast notifications
- Error boundaries
- Empty states
- Data tables with pagination
- Modal forms
- Accessibility features

## 🔄 Grading System

| Grade | Point | Score Range |
|-------|-------|-------------|
| A | 5 | 70-100 |
| B | 4 | 60-69 |
| C | 3 | 50-59 |
| D | 2 | 40-49 |
| E | 1 | 35-39 |
| F | 0 | 0-34 |

## 📞 Support

For issues, questions, or feature requests, please create an issue in the repository.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

Built with ❤️ using React, Firebase, and Tailwind CSS.

---

**Version**: 1.0.0  
**Last Updated**: 2024
