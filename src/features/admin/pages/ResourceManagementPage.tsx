import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import PortalLayout from '@/features/portal/components/PortalLayout';
import { adminNav } from '@/features/portal/data/portalPages';
import {
  createResource,
  deleteResource,
  exportCsv,
  fetchResource,
  updateResource,
  type AdminRecord,
  type AdminResource,
} from '@/features/admin/services/adminService';
import { useAuthStore } from '@/stores/authStore';

interface FieldConfig {
  name: string;
  label: string;
  required?: boolean;
  type?: 'text' | 'number' | 'select' | 'textarea';
  options?: string[];
}

interface ResourceConfig {
  resource: AdminResource;
  title: string;
  description: string;
  fields: FieldConfig[];
  columns: string[];
  superAdminDeleteOnly?: boolean;
}

export const resourceConfigs: Record<AdminResource, ResourceConfig> = {
  courses: {
    resource: 'courses',
    title: 'Courses',
    description: 'Manage course codes, units, levels, lecturers, and departments.',
    columns: ['code', 'title', 'creditUnit', 'level', 'semester', 'department', 'lecturer'],
    fields: [
      { name: 'code', label: 'Course Code', required: true },
      { name: 'title', label: 'Course Title', required: true },
      { name: 'creditUnit', label: 'Credit Unit', type: 'number', required: true },
      { name: 'level', label: 'Level', required: true },
      { name: 'semester', label: 'Semester', required: true },
      { name: 'department', label: 'Department', required: true },
      { name: 'faculty', label: 'Faculty' },
      { name: 'lecturer', label: 'Assigned Lecturer' },
      { name: 'category', label: 'Category', type: 'select', options: ['core', 'elective', 'gst'] },
    ],
  },
  departments: {
    resource: 'departments',
    title: 'Departments',
    description: 'Create and maintain departments, HODs, and faculty mappings.',
    columns: ['name', 'code', 'faculty', 'hod', 'status'],
    fields: [
      { name: 'name', label: 'Department Name', required: true },
      { name: 'code', label: 'Code', required: true },
      { name: 'faculty', label: 'Faculty', required: true },
      { name: 'hod', label: 'HOD' },
      { name: 'status', label: 'Status', type: 'select', options: ['active', 'archived'] },
    ],
    superAdminDeleteOnly: true,
  },
  faculties: {
    resource: 'faculties',
    title: 'Faculties',
    description: 'Create and maintain faculties, deans, and status.',
    columns: ['name', 'code', 'dean', 'status'],
    fields: [
      { name: 'name', label: 'Faculty Name', required: true },
      { name: 'code', label: 'Code', required: true },
      { name: 'dean', label: 'Dean' },
      { name: 'status', label: 'Status', type: 'select', options: ['active', 'archived'] },
    ],
    superAdminDeleteOnly: true,
  },
  results: {
    resource: 'results',
    title: 'Results',
    description: 'View, edit, publish, and unpublish student result records.',
    columns: ['studentId', 'courseCode', 'courseName', 'totalScore', 'grade', 'semester', 'session', 'status'],
    fields: [
      { name: 'studentId', label: 'Student ID', required: true },
      { name: 'courseId', label: 'Course ID' },
      { name: 'courseCode', label: 'Course Code', required: true },
      { name: 'courseName', label: 'Course Name', required: true },
      { name: 'caScore', label: 'CA Score', type: 'number', required: true },
      { name: 'examScore', label: 'Exam Score', type: 'number', required: true },
      { name: 'totalScore', label: 'Total Score', type: 'number', required: true },
      { name: 'grade', label: 'Grade', type: 'select', options: ['A', 'B', 'C', 'D', 'E', 'F'] },
      { name: 'semester', label: 'Semester', required: true },
      { name: 'session', label: 'Session', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['pending', 'approved', 'rejected', 'published', 'unpublished'] },
    ],
    superAdminDeleteOnly: true,
  },
  announcements: {
    resource: 'announcements',
    title: 'Announcements',
    description: 'Create, edit, publish, unpublish, or archive announcements.',
    columns: ['title', 'targetRole', 'priority', 'status', 'postedBy'],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'content', label: 'Content', type: 'textarea', required: true },
      { name: 'targetRole', label: 'Audience', type: 'select', options: ['all', 'admin', 'lecturer', 'student'] },
      { name: 'priority', label: 'Priority', type: 'select', options: ['low', 'medium', 'high'] },
      { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published', 'archived'] },
    ],
  },
  semesters: {
    resource: 'semesters',
    title: 'Semesters',
    description: 'Manage academic semesters and active session windows.',
    columns: ['name', 'session', 'startDate', 'endDate', 'isActive'],
    fields: [
      { name: 'name', label: 'Semester Name', required: true },
      { name: 'session', label: 'Session', required: true },
      { name: 'startDate', label: 'Start Date', required: true },
      { name: 'endDate', label: 'End Date', required: true },
      { name: 'isActive', label: 'Active', type: 'select', options: ['false', 'true'] },
    ],
    superAdminDeleteOnly: true,
  },
};

function valueForDisplay(value: unknown) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function parseFormValue(field: FieldConfig, value: string) {
  if (field.type === 'number') return Number(value);
  if (field.name === 'isActive') return value === 'true';
  return value;
}

export default function ResourceManagementPage({ resource }: { resource: AdminResource }) {
  const config = resourceConfigs[resource];
  const { user } = useAuthStore();
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const isSuperAdmin = user?.role === 'super_admin';

  const loadRecords = async () => {
    setLoading(true);
    try {
      setRecords(await fetchResource(resource));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Unable to load ${config.title.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRecords();
  }, [resource]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    return records.filter((record) => !term || Object.values(record).some((value) => valueForDisplay(value).toLowerCase().includes(term)));
  }, [records, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(Object.fromEntries(config.fields.map((field) => [field.name, field.options?.[0] ?? ''])));
  };

  const openEdit = (record: AdminRecord) => {
    setEditing(record);
    setForm(Object.fromEntries(config.fields.map((field) => [field.name, valueForDisplay(record[field.name])])));
  };

  const closeModal = () => {
    setEditing(null);
    setForm({});
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missing = config.fields.find((field) => field.required && !form[field.name]?.trim());
    if (missing) {
      toast.error(`${missing.label} is required.`);
      return;
    }

    const payload = Object.fromEntries(config.fields.map((field) => [field.name, parseFormValue(field, form[field.name] ?? '')]));
    setSaving(true);
    try {
      if (editing) {
        await updateResource(resource, editing.id, payload);
        toast.success(`${config.title} record updated.`);
      } else {
        await createResource(resource, payload);
        toast.success(`${config.title} record created.`);
      }
      closeModal();
      await loadRecords();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Unable to save ${config.title.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record: AdminRecord) => {
    if (config.superAdminDeleteOnly && !isSuperAdmin) {
      toast.error('Only super admins can delete this record.');
      return;
    }
    if (!window.confirm(`Delete this ${config.title.toLowerCase()} record?`)) return;

    try {
      await deleteResource(resource, record.id);
      toast.success('Record deleted.');
      await loadRecords();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete record.');
    }
  };

  return (
    <PortalLayout title="Admin" subtitle="Admin Console" navItems={adminNav}>
      <div className="space-y-6">
        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-400">Admin Console</p>
              <h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">{config.title}</h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-slate-400">{config.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary gap-2" onClick={openCreate}>
                <Plus size={18} aria-hidden="true" />
                Add
              </button>
              <button type="button" className="btn btn-secondary gap-2" onClick={() => exportCsv(`${resource}.csv`, filteredRecords)}>
                <Download size={18} aria-hidden="true" />
                Export
              </button>
              <button type="button" className="btn btn-secondary gap-2" onClick={loadRecords}>
                <RefreshCw size={18} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>
        </section>

        <label className="relative block rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-400" size={18} aria-hidden="true" />
          <input className="w-full pl-10 dark:bg-slate-950 dark:text-white dark:border-slate-800" value={search} placeholder={`Search ${config.title.toLowerCase()}...`} onChange={(event) => setSearch(event.target.value)} />
        </label>

        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-xs uppercase text-gray-500 dark:text-slate-400">
                <tr>
                  {config.columns.map((column) => <th key={column} className="px-5 py-3">{column}</th>)}
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {loading ? (
                  <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={config.columns.length + 1}>Loading records...</td></tr>
                ) : filteredRecords.length === 0 ? (
                  <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={config.columns.length + 1}>No records found.</td></tr>
                ) : filteredRecords.map((record) => (
                  <tr key={record.id}>
                    {config.columns.map((column, index) => (
                      <td key={column} className="px-5 py-4 text-gray-700 dark:text-slate-300">
                        {index === 0 ? <span className="font-semibold text-gray-950 dark:text-white">{valueForDisplay(record[column])}</span> : valueForDisplay(record[column])}
                      </td>
                    ))}
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button type="button" className="btn btn-secondary px-3 py-2" onClick={() => openEdit(record)}>Edit</button>
                        <button type="button" className="btn btn-secondary gap-2 px-3 py-2 text-red-700 dark:text-red-400" onClick={() => handleDelete(record)}>
                          <Trash2 size={16} aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {(editing || Object.keys(form).length > 0) ? (
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4">
            <form className="w-full max-w-2xl rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-6 shadow-xl" onSubmit={handleSubmit}>
              <h3 className="text-xl font-bold text-gray-950 dark:text-white">{editing ? `Edit ${config.title}` : `Add ${config.title}`}</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {config.fields.map((field) => (
                  <label key={field.name} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                    <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">{field.label}</span>
                    {field.type === 'select' ? (
                      <select className="dark:bg-slate-950 dark:text-white dark:border-slate-800" value={form[field.name] ?? ''} required={field.required} onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}>
                        {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea className="dark:bg-slate-950 dark:text-white dark:border-slate-800" value={form[field.name] ?? ''} required={field.required} onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))} />
                    ) : (
                      <input className="dark:bg-slate-950 dark:text-white dark:border-slate-800" type={field.type ?? 'text'} value={form[field.name] ?? ''} required={field.required} onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))} />
                    )}
                  </label>
                ))}
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        ) : null}
      </div>
    </PortalLayout>
  );
}
