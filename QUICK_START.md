# Smart School Portal - Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Step 1: Setup Project Structure
```bash
cd smart-school-portal

# On Windows
python generate_project.py

# Or on macOS/Linux
python3 generate_project.py
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Firebase
1. Create `.env.local` file:
```bash
cp .env.example .env.local
```

2. Edit `.env.local` with your Firebase credentials from Firebase Console:
```
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-bucket.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### Step 4: Initialize Firebase
```bash
npm install -g firebase-tools
firebase login
firebase init
firebase deploy --only firestore:rules
```

### Step 5: Start Development Server
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Windows Shortcut
If you are on Windows, you can also double-click `START_APP.bat`. It checks for Node.js, installs dependencies if needed, and starts the Vite development server.

## 📚 Project Structure Generated

```
smart-school-portal/
├── src/
│   ├── components/          # React components
│   ├── pages/              # Page components
│   ├── hooks/              # Custom hooks
│   ├── stores/             # Zustand state management
│   ├── services/           # Firebase services
│   ├── utils/              # Utility functions
│   ├── types/              # TypeScript types
│   ├── config/             # Configuration
│   ├── App.tsx             # Root component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── public/                 # Static files
├── package.json            # Dependencies
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript config
├── tailwind.config.js      # Tailwind config
├── .env.local              # Environment variables (create this)
├── .env.example            # Example env file
└── README.md
```

## 🔑 Key Files Created

| File | Purpose |
|------|---------|
| `src/main.tsx` | Application entry point |
| `src/App.tsx` | Root component with routing |
| `src/config/firebase.config.ts` | Firebase initialization |
| `src/stores/authStore.ts` | Authentication state |
| `src/stores/uiStore.ts` | UI state (theme, sidebar, etc) |
| `src/types/index.ts` | Type definitions |
| `index.html` | HTML template |
| `vite.config.ts` | Vite build configuration |
| `tailwind.config.js` | Tailwind CSS configuration |

## 🏗️ Architecture Overview

### Frontend (React + Vite)
- **Routing:** React Router v6
- **State:** Zustand (lightweight store)
- **Styling:** Tailwind CSS
- **Forms:** React Hook Form + Zod validation
- **UI:** Custom components + Framer Motion
- **Charts:** Recharts for analytics

### Backend (Firebase)
- **Auth:** Firebase Authentication
- **Database:** Cloud Firestore
- **Storage:** Firebase Storage (files, images)
- **Hosting:** Firebase Hosting
- **Security:** Firestore security rules (RBAC)

## 👥 User Roles & Access

### Super Admin
- `email: admin@smartschool.com`
- `password: Admin@123`
- Full system access

### Admin
- `email: schooladmin@smartschool.com`
- `password: Admin@123`
- User, course, and academic management

### Lecturer
- `email: lecturer@smartschool.com`
- `password: Lecturer@123`
- Course and grade management

### Student
- `email: student@smartschool.com`
- `password: Student@123`
- Personal data and academic info

## 📁 Adding New Features

### Adding a New Page
```typescript
// 1. Create page in src/pages/YourPage.tsx
import React from 'react';
import Layout from '@components/common/Layout';

export default function YourPage() {
  return (
    <Layout>
      <h1>Your Page</h1>
    </Layout>
  );
}

// 2. Add route in src/App.tsx
<Route path="/your-page" element={<YourPage />} />
```

### Adding a New Component
```typescript
// src/components/YourComponent.tsx
import React from 'react';

interface Props {
  title: string;
}

export default function YourComponent({ title }: Props) {
  return <div>{title}</div>;
}
```

### Adding a New Service
```typescript
// src/services/your.service.ts
import { db } from '../config/firebase.config';
import { collection, getDocs } from 'firebase/firestore';

export const getYourData = async () => {
  const snapshot = await getDocs(collection(db, 'your_collection'));
  return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
};
```

## 🗄️ Firestore Collections to Create

1. **users** - User accounts with roles
2. **students** - Student profiles
3. **lecturers** - Lecturer profiles
4. **courses** - Course information
5. **results** - Student grades
6. **attendance** - Attendance records
7. **payments** - Payment transactions
8. **announcements** - System announcements
9. **notifications** - User notifications
10. **departments** - Academic departments
11. **faculties** - Faculties
12. **semesters** - Academic semesters
13. **sessions** - Academic sessions

See `IMPLEMENTATION_GUIDE.md` for complete schema details.

## 🔐 Security & Deployment

### Before Going Live
1. Update Firebase security rules (`firestore.rules`)
2. Configure environment variables for production
3. Enable required Firebase services
4. Test all user roles and permissions
5. Run through complete user flows

### Deploy to Firebase Hosting
```bash
npm run build
firebase deploy
```

Your app will be live at: `https://your-project.web.app`

## 📦 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build locally
npm run lint         # Run ESLint
npm run type-check   # Type checking with TypeScript
npm run format       # Format code with Prettier (if configured)
```

## 🆘 Troubleshooting

### Firebase not connecting?
- Verify .env.local has correct credentials
- Check Firebase project is active
- Ensure Firestore database is created

### Authentication failing?
- Enable Email/Password in Firebase Console
- Check user exists in Firestore
- Clear browser cache and try again

### Styles not loading?
- Restart dev server (`npm run dev`)
- Check `tailwind.config.js` includes all template paths
- Clear PostCSS cache

### Port 3000 already in use?
```bash
# Use different port
npm run dev -- --port 3001
```

## 📚 Learning Resources

- **React:** https://react.dev
- **Firebase:** https://firebase.google.com/docs
- **TypeScript:** https://www.typescriptlang.org/docs
- **Tailwind:** https://tailwindcss.com/docs
- **Vite:** https://vitejs.dev
- **Zustand:** https://github.com/pmndrs/zustand

## 🎓 Next Steps

1. ✅ Run `npm install` to install dependencies
2. ✅ Set up Firebase project and credentials
3. ✅ Start dev server with `npm run dev`
4. ✅ Create sample data in Firestore
5. ✅ Test login with sample accounts
6. ✅ Build out components and pages
7. ✅ Deploy to Firebase Hosting

## 💡 Development Tips

- Use React DevTools browser extension for debugging
- Use Firebase Emulator Suite for local testing
- Keep components small and reusable
- Use TypeScript for type safety
- Follow the established folder structure
- Commit frequently with descriptive messages

## 📞 Support

For detailed documentation, see:
- `README.md` - Project overview
- `IMPLEMENTATION_GUIDE.md` - Complete implementation details
- `CODE_GENERATION_GUIDE.md` - Code generation instructions

---

**Happy Coding! 🚀**

If you have any questions or need help, refer to the official documentation or Firebase support.
