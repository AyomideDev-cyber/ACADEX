import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Download, Printer } from 'lucide-react';
import { ROUTES } from '@/app/router/routes.config';
import PortalLayout from '@/features/portal/components/PortalLayout';
import { adminNav } from '@/features/portal/data/portalPages';
import { fetchStudentById } from '@/features/students/services/studentService';
import type { ManagedStudent } from '@/features/students/types';
import { exportStudentProfilePdf, printStudentProfile } from '@/features/students/utils/studentExport';

export default function StudentProfilePage() {
  const { studentId } = useParams();
  const [student, setStudent] = useState<ManagedStudent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStudent() {
      setLoading(true);
      setStudent(studentId ? await fetchStudentById(studentId) : null);
      setLoading(false);
    }
    void loadStudent();
  }, [studentId]);

  return (
    <PortalLayout title="Student Profile" subtitle="Admin Console" navItems={adminNav}>
      {loading ? (
        <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-gray-500 dark:text-slate-400">Loading student profile...</div>
      ) : !student ? (
        <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <p className="font-semibold text-gray-950 dark:text-white">Student not found</p>
          <Link to={ROUTES.ADMIN_STUDENTS} className="btn btn-primary mt-4">Back to students</Link>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-400">{student.matricNumber}</p>
                <h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">{student.firstName} {student.lastName}</h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-slate-400">{student.department} - {student.faculty}</p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <button type="button" className="btn btn-secondary gap-2" onClick={() => exportStudentProfilePdf(student)}>
                  <Download size={18} aria-hidden="true" />
                  Export PDF
                </button>
                <button type="button" className="btn btn-secondary gap-2" onClick={printStudentProfile}>
                  <Printer size={18} aria-hidden="true" />
                  Print Profile
                </button>
                <Link to={ROUTES.ADMIN_STUDENTS} className="btn btn-primary">Back</Link>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
            <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-950 dark:text-white">Student Information</h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  ['Email', student.email],
                  ['Phone', student.phone],
                  ['Level', student.level],
                  ['Semester', student.currentSemester],
                  ['Registration Status', student.registrationStatus],
                  ['Date Created', student.dateCreated],
                ].map(([label, value]) => (
                  <div key={label}><dt className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">{label}</dt><dd className="mt-1 font-medium text-gray-900 dark:text-white">{value}</dd></div>
                ))}
              </dl>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-950 dark:text-white">Parent Information</h3>
              <dl className="mt-4 grid gap-4">
                {[
                  ['Name', student.parent.name],
                  ['Relationship', student.parent.relationship],
                  ['Phone', student.parent.phone],
                  ['Email', student.parent.email],
                  ['Address', student.parent.address],
                ].map(([label, value]) => (
                  <div key={label}><dt className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">{label}</dt><dd className="mt-1 font-medium text-gray-900 dark:text-white">{value || 'Not provided'}</dd></div>
                ))}
              </dl>
            </div>
          </section>

          <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="border-b border-gray-200 dark:border-slate-800 p-5"><h3 className="text-lg font-bold text-gray-950 dark:text-white">Academic History</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-gray-50 dark:bg-slate-800/50 text-xs uppercase text-gray-500 dark:text-slate-400">
                  <tr><th className="px-5 py-3">Session</th><th className="px-5 py-3">Semester</th><th className="px-5 py-3">Level</th><th className="px-5 py-3">GPA</th><th className="px-5 py-3">CGPA</th><th className="px-5 py-3">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {student.academicHistory.length === 0 ? (
                    <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={6}>No academic history recorded yet.</td></tr>
                  ) : student.academicHistory.map((record) => (
                    <tr key={`${record.session}-${record.semester}-${record.level}`}>
                      <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{record.session}</td><td className="px-5 py-4 text-gray-700 dark:text-slate-300">{record.semester}</td><td className="px-5 py-4 text-gray-700 dark:text-slate-300">{record.level}</td><td className="px-5 py-4 text-gray-700 dark:text-slate-300">{record.gpa}</td><td className="px-5 py-4 text-gray-700 dark:text-slate-300">{record.cgpa}</td><td className="px-5 py-4 text-gray-700 dark:text-slate-300">{record.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </PortalLayout>
  );
}
