import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Download, RefreshCw, Search } from 'lucide-react';
import PortalLayout from '@/features/portal/components/PortalLayout';
import { adminNav } from '@/features/portal/data/portalPages';
import { db } from '@/lib/firebase';
import { exportCsv } from '@/features/admin/services/adminService';

interface AuditLog {
  id: string;
  source: 'auditLogs' | 'activityLogs';
  actorId: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

function normalizeDate(value: unknown) {
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return (value.toDate() as Date).toLocaleString();
  }
  if (typeof value === 'string') return new Date(value).toLocaleString();
  return '';
}

function normalizeLog(id: string, source: AuditLog['source'], data: Record<string, unknown>): AuditLog {
  return {
    id,
    source,
    actorId: String(data.actorId ?? data.userId ?? ''),
    action: String(data.action ?? data.type ?? 'activity'),
    target: String(data.target ?? data.entityId ?? ''),
    details: String(data.details ?? data.description ?? ''),
    createdAt: normalizeDate(data.createdAt ?? data.timestamp),
  };
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const [auditSnapshot, activitySnapshot] = await Promise.all([
        getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(250))),
        getDocs(query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(250))),
      ]);
      const merged = [
        ...auditSnapshot.docs.map((logDoc) => normalizeLog(logDoc.id, 'auditLogs', logDoc.data())),
        ...activitySnapshot.docs.map((logDoc) => normalizeLog(logDoc.id, 'activityLogs', logDoc.data())),
      ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
      setLogs(merged);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to load audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    const term = search.trim().toLowerCase();
    return logs.filter((log) => !term || Object.values(log).some((value) => String(value).toLowerCase().includes(term)));
  }, [logs, search]);

  return (
    <PortalLayout title="Audit Logs" subtitle="Super Admin" navItems={adminNav}>
      <div className="space-y-6">
        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-400">Security</p>
              <h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">Audit Logs</h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-slate-400">Review account changes, admin actions, and portal activity.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-secondary gap-2" onClick={() => exportCsv('audit-logs.csv', filteredLogs.map((log) => ({ ...log })))}>
                <Download size={18} aria-hidden="true" />
                Export
              </button>
              <button type="button" className="btn btn-secondary gap-2" onClick={loadLogs}>
                <RefreshCw size={18} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>
        </section>

        <label className="relative block rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-400" size={18} aria-hidden="true" />
          <input className="w-full pl-10 dark:bg-slate-950 dark:text-white dark:border-slate-800" value={search} placeholder="Search actor, action, target, or details..." onChange={(event) => setSearch(event.target.value)} />
        </label>

        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-xs uppercase text-gray-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Details</th>
                  <th className="px-5 py-3">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {loading ? (
                  <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={6}>Loading audit logs...</td></tr>
                ) : filteredLogs.length === 0 ? (
                  <tr><td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={6}>No audit logs found.</td></tr>
                ) : filteredLogs.map((log) => (
                  <tr key={`${log.source}-${log.id}`}>
                    <td className="px-5 py-4 text-gray-600 dark:text-slate-400">{log.createdAt}</td>
                    <td className="px-5 py-4 font-medium text-gray-950 dark:text-white">{log.actorId || 'System'}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{log.action}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{log.target || '-'}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{log.details || '-'}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{log.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PortalLayout>
  );
}
