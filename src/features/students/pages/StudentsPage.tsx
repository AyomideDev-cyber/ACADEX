import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, FileDown, Pencil, Plus, Printer, Search, Trash2, Upload, UserCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';
import PortalLayout from '@/features/portal/components/PortalLayout';
import { adminNav } from '@/features/portal/data/portalPages';
import {
  bulkDeleteStudents,
  createStudent,
  fetchStudents,
  filterStudents,
  importStudents,
  parseStudentCsv,
  updateStudent,
} from '@/features/students/services/studentService';
import type { ManagedStudent, RegistrationStatus, StudentFilters } from '@/features/students/types';
import { exportStudentsCsv } from '@/features/students/utils/studentExport';

const pageSize = 8;
const statuses: Array<'All' | RegistrationStatus> = ['All', 'Registered', 'Pending', 'Suspended', 'Graduated'];
const emptyForm: Omit<ManagedStudent, 'id'> = {
  matricNumber: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  department: '',
  faculty: '',
  level: '',
  currentSemester: '',
  registrationStatus: 'Pending',
  parent: {
    name: '',
    phone: '',
    email: '',
    relationship: 'Guardian',
    address: '',
  },
  academicHistory: [],
  dateCreated: new Date().toISOString(),
};

export default function StudentsPage() {
  const [students, setStudents] = useState<ManagedStudent[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingStudent, setEditingStudent] = useState<ManagedStudent | null>(null);
  const [form, setForm] = useState<Omit<ManagedStudent, 'id'> | null>(null);
  const [filters, setFilters] = useState<StudentFilters>({ search: '', department: 'All', level: 'All', status: 'All' });

  const loadStudents = async () => {
    setLoading(true);
    try {
      setStudents(await fetchStudents());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStudents();
  }, []);

  const departments = useMemo(() => ['All', ...Array.from(new Set(students.map((student) => student.department).filter(Boolean)))], [students]);
  const levels = useMemo(() => ['All', ...Array.from(new Set(students.map((student) => student.level).filter(Boolean)))], [students]);
  const filteredStudents = useMemo(() => filterStudents(students, filters), [students, filters]);
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const paginatedStudents = filteredStudents.slice((page - 1) * pageSize, page * pageSize);

  const updateFilter = <K extends keyof StudentFilters>(key: K, value: StudentFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const toggleSelected = (studentId: string) => {
    setSelected((current) => (current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]));
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const importedStudents = parseStudentCsv(await file.text());
      await importStudents(importedStudents);
      toast.success(`${importedStudents.length} students imported.`);
      await loadStudents();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to import students.');
    } finally {
      event.target.value = '';
    }
  };

  const handleBulkDelete = async () => {
    if (selected.length === 0) {
      toast.error('Select students to delete.');
      return;
    }
    if (!window.confirm(`Delete ${selected.length} selected students?`)) return;
    try {
      await bulkDeleteStudents(selected);
      setSelected([]);
      toast.success('Selected students deleted.');
      await loadStudents();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete selected students.');
    }
  };

  const openCreate = () => {
    setEditingStudent(null);
    setForm({ ...emptyForm, dateCreated: new Date().toISOString() });
  };

  const openEdit = (student: ManagedStudent) => {
    setEditingStudent(student);
    setForm({
      userId: student.userId,
      matricNumber: student.matricNumber,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      department: student.department,
      faculty: student.faculty,
      level: student.level,
      currentSemester: student.currentSemester,
      registrationStatus: student.registrationStatus,
      parent: { ...student.parent },
      academicHistory: student.academicHistory,
      dateCreated: student.dateCreated || new Date().toISOString(),
    });
  };

  const closeModal = () => {
    setEditingStudent(null);
    setForm(null);
  };

  const updateForm = (field: keyof Omit<ManagedStudent, 'id' | 'parent' | 'academicHistory'>, value: string) => {
    setForm((current) => current ? { ...current, [field]: value } : current);
  };

  const updateParent = (field: keyof ManagedStudent['parent'], value: string) => {
    setForm((current) => current ? { ...current, parent: { ...current.parent, [field]: value } } : current);
  };

  const handleSaveStudent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.matricNumber.trim()) {
      toast.error('First name, last name, email, and matric number are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, form);
        toast.success('Student record updated.');
      } else {
        await createStudent(form);
        toast.success('Student record created.');
      }
      closeModal();
      await loadStudents();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save student.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout title="Students" subtitle="Admin Console" navItems={adminNav}>
      <div className="space-y-6">
        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-400">Student Management</p>
              <h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">Students</h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-slate-400">Search, filter, import, export, and manage full student records.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary gap-2" onClick={openCreate}>
                <Plus size={18} aria-hidden="true" />
                Add Student
              </button>
              <label className="btn btn-secondary gap-2">
                <Upload size={18} aria-hidden="true" />
                Bulk Import
                <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
              </label>
              <button type="button" className="btn btn-secondary gap-2" onClick={() => exportStudentsCsv(filteredStudents, 'students.csv')}>
                <Download size={18} aria-hidden="true" />
                Export Excel
              </button>
              <button type="button" className="btn btn-secondary gap-2" onClick={() => window.print()}>
                <Printer size={18} aria-hidden="true" />
                Print
              </button>
              <button type="button" className="btn btn-secondary gap-2 text-red-700" onClick={handleBulkDelete}>
                <Trash2 size={18} aria-hidden="true" />
                Bulk Delete
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-3 rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm lg:grid-cols-[1.4fr_0.8fr_0.7fr_0.7fr]">
          <label className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} aria-hidden="true" />
            <input className="w-full pl-10 dark:bg-slate-950 dark:text-white dark:border-slate-800" placeholder="Search students..." value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} />
          </label>
          <select value={filters.department} className="dark:bg-slate-950 dark:text-white dark:border-slate-800" onChange={(event) => updateFilter('department', event.target.value)}>
            {departments.map((department) => <option key={department} value={department}>{department}</option>)}
          </select>
          <select value={filters.level} className="dark:bg-slate-950 dark:text-white dark:border-slate-800" onChange={(event) => updateFilter('level', event.target.value)}>
            {levels.map((level) => <option key={level} value={level}>{level}</option>)}
          </select>
          <select value={filters.status} className="dark:bg-slate-950 dark:text-white dark:border-slate-800" onChange={(event) => updateFilter('status', event.target.value as StudentFilters['status'])}>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </section>

        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-xs uppercase text-gray-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Select</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Parent</th>
                  <th className="px-5 py-3">Level</th>
                  <th className="px-5 py-3">Registration</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {loading ? (
                  <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={7}>Loading students...</td></tr>
                ) : paginatedStudents.length === 0 ? (
                  <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={7}>No students found.</td></tr>
                ) : paginatedStudents.map((student) => (
                  <tr key={student.id}>
                    <td className="px-5 py-4"><input type="checkbox" checked={selected.includes(student.id)} onChange={() => toggleSelected(student.id)} /></td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-950 dark:text-white">{student.firstName} {student.lastName}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{student.matricNumber} - {student.email}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{student.department}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{student.parent.name || 'Not provided'}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{student.level}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{student.registrationStatus}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Link to={`${ROUTES.ADMIN_STUDENTS}/${student.id}`} className="btn btn-secondary gap-2 px-3 py-2">
                          <UserCircle size={16} aria-hidden="true" />
                          Profile
                        </Link>
                        <button type="button" className="btn btn-secondary gap-2 px-3 py-2" onClick={() => openEdit(student)}>
                          <Pencil size={16} aria-hidden="true" />
                          Edit
                        </button>
                        <button type="button" className="btn btn-secondary gap-2 px-3 py-2" onClick={() => exportStudentsCsv([student], `${student.matricNumber}.csv`)}>
                          <FileDown size={16} aria-hidden="true" />
                          Export
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 border-t border-gray-200 dark:border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500 dark:text-slate-400">Showing {paginatedStudents.length} of {filteredStudents.length} students - {selected.length} selected</p>
            <div className="flex items-center gap-2">
              <button type="button" className="btn btn-secondary px-3 py-2" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
              <span className="text-sm font-medium text-gray-600 dark:text-slate-300">Page {page} of {totalPages}</span>
              <button type="button" className="btn btn-secondary px-3 py-2" disabled={page === totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>Next</button>
            </div>
          </div>
        </section>

        {form ? (
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4">
            <form className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-6 shadow-xl" onSubmit={handleSaveStudent}>
              <h3 className="text-xl font-bold text-gray-950 dark:text-white">{editingStudent ? 'Edit Student' : 'Add Student'}</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Matric Number</span>
                  <input value={form.matricNumber} required onChange={(event) => updateForm('matricNumber', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">First Name</span>
                  <input value={form.firstName} required onChange={(event) => updateForm('firstName', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Last Name</span>
                  <input value={form.lastName} required onChange={(event) => updateForm('lastName', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Email</span>
                  <input type="email" value={form.email} required onChange={(event) => updateForm('email', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Phone</span>
                  <input value={form.phone} onChange={(event) => updateForm('phone', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Faculty</span>
                  <input value={form.faculty} onChange={(event) => updateForm('faculty', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Department</span>
                  <input value={form.department} onChange={(event) => updateForm('department', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Level</span>
                  <input value={form.level} onChange={(event) => updateForm('level', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Semester</span>
                  <input value={form.currentSemester} onChange={(event) => updateForm('currentSemester', event.target.value)} />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-medium text-gray-700">Registration Status</span>
                  <select value={form.registrationStatus} onChange={(event) => updateForm('registrationStatus', event.target.value as RegistrationStatus)}>
                    {statuses.filter((status) => status !== 'All').map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-6">
                <h4 className="font-semibold text-gray-950">Parent Information</h4>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label>
                    <span className="mb-1 block text-sm font-medium text-gray-700">Parent Name</span>
                    <input value={form.parent.name} onChange={(event) => updateParent('name', event.target.value)} />
                  </label>
                  <label>
                    <span className="mb-1 block text-sm font-medium text-gray-700">Parent Phone</span>
                    <input value={form.parent.phone} onChange={(event) => updateParent('phone', event.target.value)} />
                  </label>
                  <label>
                    <span className="mb-1 block text-sm font-medium text-gray-700">Parent Email</span>
                    <input type="email" value={form.parent.email} onChange={(event) => updateParent('email', event.target.value)} />
                  </label>
                  <label>
                    <span className="mb-1 block text-sm font-medium text-gray-700">Relationship</span>
                    <input value={form.parent.relationship} onChange={(event) => updateParent('relationship', event.target.value)} />
                  </label>
                  <label className="sm:col-span-2">
                    <span className="mb-1 block text-sm font-medium text-gray-700">Address</span>
                    <input value={form.parent.address} onChange={(event) => updateParent('address', event.target.value)} />
                  </label>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Student'}</button>
              </div>
            </form>
          </div>
        ) : null}
      </div>
    </PortalLayout>
  );
}
