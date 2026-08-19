import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, KeyRound, Plus, RefreshCw, Search, Trash2, UserPlus } from 'lucide-react';
import PortalLayout from '@/features/portal/components/PortalLayout';
import { adminNav } from '@/features/portal/data/portalPages';
import {
  createPortalUser,
  deletePortalUser,
  exportCsv,
  fetchUsers,
  generatePasswordReset,
  inviteLecturer,
  setUserStatus,
  updateUserProfile,
  type AdminUserForm,
} from '@/features/admin/services/adminService';
import type { User, UserRole, UserStatus } from '@/shared/types';
import { useAuthStore } from '@/stores/authStore';

const initialForm: AdminUserForm = {
  displayName: '',
  email: '',
  role: 'student',
  phone: '',
  department: '',
  faculty: '',
};

export default function UsersManagementPage() {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | UserRole>('All');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState<'add' | 'invite' | 'edit' | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [form, setForm] = useState<AdminUserForm>(initialForm);

  const isSuperAdmin = currentUser?.role === 'super_admin';

  const loadUsers = async () => {
    setLoading(true);
    try {
      setUsers(await fetchUsers());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((portalUser) => {
      const matchesSearch =
        !term ||
        portalUser.displayName.toLowerCase().includes(term) ||
        portalUser.email.toLowerCase().includes(term) ||
        portalUser.department?.toLowerCase().includes(term) ||
        portalUser.faculty?.toLowerCase().includes(term);
      const matchesRole = roleFilter === 'All' || portalUser.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [roleFilter, search, users]);

  const openAdd = () => {
    setForm(initialForm);
    setSelectedUser(null);
    setModal('add');
  };

  const openInvite = () => {
    setForm({ ...initialForm, role: 'lecturer' });
    setSelectedUser(null);
    setModal('invite');
  };

  const openEdit = (portalUser: User) => {
    setSelectedUser(portalUser);
    setForm({
      displayName: portalUser.displayName,
      email: portalUser.email,
      role: portalUser.role === 'super_admin' ? 'admin' : portalUser.role,
      phone: portalUser.phone ?? '',
      department: portalUser.department ?? '',
      faculty: portalUser.faculty ?? '',
    });
    setModal('edit');
  };

  const validateForm = () => {
    if (!form.displayName.trim() || !form.email.trim() || !form.role) {
      toast.error('Name, email, and role are required.');
      return false;
    }

    if (form.role === 'admin' && !isSuperAdmin) {
      toast.error('Only super admins can create or assign admin roles.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) return;
    setSaving(true);

    try {
      if (modal === 'edit' && selectedUser) {
        await updateUserProfile(selectedUser.uid, {
          displayName: form.displayName,
          phone: form.phone,
          department: form.department,
          faculty: form.faculty,
          role: form.role,
        });
        toast.success('User updated.');
      } else if (modal === 'invite') {
        const result = await inviteLecturer(form);
        toast.success('Lecturer invited. Password reset link generated.');
        if (result.resetLink) await navigator.clipboard.writeText(result.resetLink);
      } else {
        const result = await createPortalUser(form);
        toast.success('User created. Password reset link copied when available.');
        if (result.resetLink) await navigator.clipboard.writeText(result.resetLink);
      }

      setModal(null);
      await loadUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save user.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (portalUser: User, status: UserStatus) => {
    try {
      await setUserStatus(portalUser.uid, status);
      toast.success(`User ${status}.`);
      await loadUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update user status.');
    }
  };

  const handleDelete = async (portalUser: User) => {
    if (!window.confirm(`Delete ${portalUser.displayName}? This removes the Auth account and user profile.`)) return;
    try {
      await deletePortalUser(portalUser.uid);
      toast.success('User deleted.');
      await loadUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete user.');
    }
  };

  const handleReset = async (portalUser: User) => {
    try {
      const resetLink = await generatePasswordReset(portalUser.uid);
      await navigator.clipboard.writeText(resetLink);
      toast.success('Password reset link copied.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to generate reset link.');
    }
  };

  return (
    <PortalLayout title="Admin" subtitle="Admin Console" navItems={adminNav}>
      <div className="space-y-6">
        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-400">User Management</p>
              <h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">Users</h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-slate-400">Create accounts, manage roles, suspend users, and generate reset links.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary gap-2" onClick={openAdd}>
                <Plus size={18} aria-hidden="true" />
                Add User
              </button>
              <button type="button" className="btn btn-secondary gap-2" onClick={openInvite}>
                <UserPlus size={18} aria-hidden="true" />
                Invite Lecturer
              </button>
              <button
                type="button"
                className="btn btn-secondary gap-2"
                onClick={() => exportCsv('users.csv', filteredUsers.map((portalUser) => ({
                  name: portalUser.displayName,
                  email: portalUser.email,
                  role: portalUser.role,
                  status: portalUser.status,
                  department: portalUser.department ?? '',
                  faculty: portalUser.faculty ?? '',
                  lastLogin: portalUser.lastLogin?.toISOString() ?? '',
                })))}
              >
                <Download size={18} aria-hidden="true" />
                Export Users
              </button>
              <button type="button" className="btn btn-secondary gap-2" onClick={loadUsers}>
                <RefreshCw size={18} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-3 rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm lg:grid-cols-[1fr_220px]">
          <label className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} aria-hidden="true" />
            <input className="w-full pl-10 dark:bg-slate-950 dark:text-white dark:border-slate-800" placeholder="Search users..." value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <select value={roleFilter} className="dark:bg-slate-950 dark:text-white dark:border-slate-800" onChange={(event) => setRoleFilter(event.target.value as 'All' | UserRole)}>
            {['All', 'super_admin', 'admin', 'lecturer', 'student'].map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </section>

        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-xs uppercase text-gray-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Last Login</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {loading ? (
                  <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={6}>Loading users...</td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={6}>No users found.</td></tr>
                ) : filteredUsers.map((portalUser) => {
                  const protectedTarget = portalUser.role === 'super_admin' || (portalUser.role === 'admin' && !isSuperAdmin);
                  return (
                    <tr key={portalUser.uid}>
                      <td className="px-5 py-4 font-semibold text-gray-950 dark:text-white">{portalUser.displayName}</td>
                      <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{portalUser.email}</td>
                      <td className="px-5 py-4 capitalize text-gray-700 dark:text-slate-300">{portalUser.role}</td>
                      <td className="px-5 py-4 capitalize text-gray-700 dark:text-slate-300">{portalUser.status}</td>
                      <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{portalUser.lastLogin?.toLocaleString() ?? 'Never'}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button type="button" className="btn btn-secondary px-3 py-2" onClick={() => openEdit(portalUser)} disabled={protectedTarget}>Edit</button>
                          <button type="button" className="btn btn-secondary px-3 py-2" onClick={() => handleStatus(portalUser, portalUser.status === 'active' ? 'suspended' : 'active')} disabled={protectedTarget}>
                            {portalUser.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button type="button" className="btn btn-secondary gap-2 px-3 py-2" onClick={() => handleReset(portalUser)} disabled={protectedTarget}>
                            <KeyRound size={16} aria-hidden="true" />
                            Reset
                          </button>
                          <button type="button" className="btn btn-secondary gap-2 px-3 py-2 text-red-700 dark:text-red-400" onClick={() => handleDelete(portalUser)} disabled={protectedTarget}>
                            <Trash2 size={16} aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {modal ? (
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4">
            <form className="w-full max-w-xl rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-6 shadow-xl" onSubmit={handleSubmit}>
              <h3 className="text-xl font-bold text-gray-950 dark:text-white">{modal === 'edit' ? 'Edit User' : modal === 'invite' ? 'Invite Lecturer' : 'Add User'}</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <input className="dark:bg-slate-950 dark:text-white dark:border-slate-800" placeholder="Full name" value={form.displayName} required onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))} />
                <input className="dark:bg-slate-950 dark:text-white dark:border-slate-800" placeholder="Email" type="email" value={form.email} required disabled={modal === 'edit'} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
                <select className="dark:bg-slate-950 dark:text-white dark:border-slate-800" value={form.role} disabled={modal === 'invite'} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value as AdminUserForm['role'] }))}>
                  {(isSuperAdmin ? ['admin', 'lecturer', 'student'] : ['lecturer', 'student']).map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
                <input className="dark:bg-slate-950 dark:text-white dark:border-slate-800" placeholder="Phone number" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
                <input className="dark:bg-slate-950 dark:text-white dark:border-slate-800" placeholder="Department" value={form.department} onChange={(event) => setForm((current) => ({ ...current, department: event.target.value }))} />
                <input className="dark:bg-slate-950 dark:text-white dark:border-slate-800" placeholder="Faculty" value={form.faculty} onChange={(event) => setForm((current) => ({ ...current, faculty: event.target.value }))} />
              </div>
              <p className="mt-4 text-sm text-gray-500 dark:text-slate-400">Passwords are never stored. New users receive a Firebase password reset/invitation link.</p>
              <div className="mt-6 flex justify-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        ) : null}
      </div>
    </PortalLayout>
  );
}
