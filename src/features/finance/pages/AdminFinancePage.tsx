import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, FileText, Plus, RefreshCw, Search } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PortalLayout from '@/features/portal/components/PortalLayout';
import { adminNav } from '@/features/portal/data/portalPages';
import type { FeeInvoice, InvoiceStatus, RemitaTransaction } from '@/features/finance/types';
import {
  calculateFinanceSummary,
  createInvoice,
  downloadReceipt,
  exportInvoicesCsv,
  fetchInvoices,
  fetchTransactions,
  verifyPayment,
} from '@/features/finance/services/financeService';

type FinanceView = 'payments' | 'invoices' | 'receipts' | 'transactions';

interface AdminFinancePageProps {
  view: FinanceView;
}

const viewTitles = {
  payments: 'Payments',
  invoices: 'Invoices',
  receipts: 'Receipts',
  transactions: 'Transactions',
};

const statuses: Array<'All' | InvoiceStatus> = ['All', 'Pending', 'Paid', 'Partial', 'Failed'];

export default function AdminFinancePage({ view }: AdminFinancePageProps) {
  const [invoices, setInvoices] = useState<FeeInvoice[]>([]);
  const [transactions, setTransactions] = useState<RemitaTransaction[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'All' | InvoiceStatus>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFinanceData() {
      setLoading(true);
      const [invoiceData, transactionData] = await Promise.all([fetchInvoices(), fetchTransactions()]);
      setInvoices(invoiceData);
      setTransactions(transactionData);
      setLoading(false);
    }

    void loadFinanceData();
  }, []);

  const filteredInvoices = useMemo(() => {
    const term = search.trim().toLowerCase();

    return invoices.filter((invoice) => {
      const matchesStatus = status === 'All' || invoice.status === status;
      const matchesSearch =
        !term ||
        invoice.studentName.toLowerCase().includes(term) ||
        invoice.invoiceNumber.toLowerCase().includes(term) ||
        invoice.studentId.toLowerCase().includes(term) ||
        invoice.rrr?.toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [invoices, search, status]);

  const summary = useMemo(() => calculateFinanceSummary(invoices), [invoices]);

  const handleCreateInvoice = async () => {
    try {
      const invoice = await createInvoice({
        studentId: 'demo-student-001',
        studentName: 'Demo Student',
        amount: 85000,
        feeType: 'School Fees',
        session: '2025/2026',
        semester: 'First',
        department: 'Computer Science',
        faculty: 'Applied Sciences',
      });
      toast.success(`Invoice created. RRR: ${invoice.rrr}`);
      window.open(invoice.paymentUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to create Remita invoice.');
    }
  };

  const handleVerify = async (invoice: FeeInvoice) => {
    if (!invoice.rrr) {
      toast.error('This invoice does not have an RRR yet.');
      return;
    }

    try {
      const result = await verifyPayment(invoice.id, invoice.rrr);
      toast.success(`Remita verification completed: ${result.status}`);
      setInvoices((current) =>
        current.map((item) =>
          item.id === invoice.id
            ? { ...item, status: result.status, amountPaid: result.status === 'Paid' ? item.amount : item.amountPaid }
            : item,
        ),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to verify payment.');
    }
  };

  const visibleTransactions = transactions.filter((transaction) => {
    const term = search.trim().toLowerCase();
    return (
      !term ||
      transaction.studentName.toLowerCase().includes(term) ||
      transaction.invoiceNumber.toLowerCase().includes(term) ||
      transaction.rrr.toLowerCase().includes(term)
    );
  });

  return (
    <PortalLayout title="Finance" subtitle="Admin Console" navItems={adminNav}>
      <div className="space-y-6">
        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-primary-700">Remita Finance</p>
              <h2 className="mt-1 text-2xl font-bold text-gray-950">{viewTitles[view]}</h2>
              <p className="mt-2 text-sm text-gray-600">
                Create invoices, generate RRRs, verify Remita payments, issue receipts, and export finance reports.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary gap-2" onClick={handleCreateInvoice}>
                <Plus size={18} aria-hidden="true" />
                Create Invoice
              </button>
              <button type="button" className="btn btn-secondary gap-2" onClick={() => exportInvoicesCsv(filteredInvoices)}>
                <Download size={18} aria-hidden="true" />
                Export Report
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total Collected</p>
            <p className="mt-2 text-3xl font-bold text-gray-950">NGN {summary.totalCollected.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Outstanding Balance</p>
            <p className="mt-2 text-3xl font-bold text-gray-950">NGN {summary.outstandingBalance.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Receipts</p>
            <p className="mt-2 text-3xl font-bold text-gray-950">{summary.receiptCount.toLocaleString()}</p>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-bold">Monthly Payment Trends</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip formatter={(value) => `NGN ${Number(value).toLocaleString()}`} />
                  <Bar dataKey="amount" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-bold">Revenue by Department</h3>
            <div className="mt-4 space-y-3">
              {summary.revenueByDepartment.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
                  <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  <span className="text-sm font-bold text-gray-950">NGN {item.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-gray-200 p-5 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} aria-hidden="true" />
              <input
                className="w-full pl-10 lg:w-96"
                placeholder="Search student, invoice number, or RRR"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <select className="w-full lg:w-48" value={status} onChange={(event) => setStatus(event.target.value as 'All' | InvoiceStatus)}>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {view === 'transactions' ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3">Reference</th>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">RRR</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {visibleTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td className="px-5 py-4 font-semibold text-gray-950">{transaction.id}</td>
                      <td className="px-5 py-4">{transaction.studentName}</td>
                      <td className="px-5 py-4">{transaction.rrr}</td>
                      <td className="px-5 py-4">NGN {transaction.amount.toLocaleString()}</td>
                      <td className="px-5 py-4">{transaction.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Invoice</th>
                    <th className="px-5 py-3">RRR</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Paid</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td className="px-5 py-8 text-center text-gray-500" colSpan={7}>
                        Loading finance records...
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-950">{invoice.studentName}</p>
                          <p className="text-xs text-gray-500">{invoice.studentId}</p>
                        </td>
                        <td className="px-5 py-4">{invoice.invoiceNumber}</td>
                        <td className="px-5 py-4">{invoice.rrr ?? 'Pending'}</td>
                        <td className="px-5 py-4">NGN {invoice.amount.toLocaleString()}</td>
                        <td className="px-5 py-4">NGN {invoice.amountPaid.toLocaleString()}</td>
                        <td className="px-5 py-4">{invoice.status}</td>
                        <td className="px-5 py-4">
                          <div className="flex gap-2">
                            <button type="button" className="btn btn-secondary gap-2 px-3 py-2" onClick={() => handleVerify(invoice)}>
                              <RefreshCw size={16} aria-hidden="true" />
                              Verify
                            </button>
                            <button type="button" className="btn btn-secondary gap-2 px-3 py-2" onClick={() => downloadReceipt(invoice)}>
                              <FileText size={16} aria-hidden="true" />
                              Receipt
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </PortalLayout>
  );
}
