import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CreditCard, Download, RefreshCw } from 'lucide-react';
import PortalLayout from '@/features/portal/components/PortalLayout';
import { studentNav } from '@/features/portal/data/portalPages';
import type { FeeInvoice } from '@/features/finance/types';
import { downloadReceipt, fetchStudentInvoices, verifyPayment } from '@/features/finance/services/financeService';
import { useAuthStore } from '@/stores/authStore';

export default function StudentPayFeesPage() {
  const { user } = useAuthStore();
  const [invoices, setInvoices] = useState<FeeInvoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStudentInvoices() {
      setLoading(true);
      const data = await fetchStudentInvoices(user?.uid ?? '');
      setInvoices(data);
      setLoading(false);
    }

    void loadStudentInvoices();
  }, [user?.uid]);

  const outstanding = invoices.reduce((sum, invoice) => sum + Math.max(invoice.amount - invoice.amountPaid, 0), 0);

  const handlePay = (invoice: FeeInvoice) => {
    if (!invoice.rrr) {
      toast.error('This invoice does not have an RRR yet. Contact finance.');
      return;
    }

    const baseUrl = import.meta.env.VITE_REMITA_CHECKOUT_URL ?? 'https://login.remita.net/remita/ecomm/finalize.reg';
    window.open(`${baseUrl}?rrr=${invoice.rrr}`, '_blank', 'noopener,noreferrer');
  };

  const handleVerify = async (invoice: FeeInvoice) => {
    if (!invoice.rrr) {
      toast.error('This invoice does not have an RRR yet.');
      return;
    }

    try {
      const result = await verifyPayment(invoice.id, invoice.rrr);
      toast.success(`Payment status: ${result.status}`);
      setInvoices((current) => current.map((item) => (item.id === invoice.id ? { ...item, status: result.status } : item)));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to verify payment.');
    }
  };

  return (
    <PortalLayout title="Pay Fees" subtitle="Student Portal" navItems={studentNav}>
      <div className="space-y-6">
        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-400">Student Finance</p>
          <h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">Pay Fees</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-slate-400">
            Pay outstanding school fees with Remita using card, bank transfer, USSD, or bank branch payment.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">Outstanding Fees</p>
            <p className="mt-2 text-3xl font-bold text-gray-950 dark:text-white">NGN {outstanding.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">Invoices</p>
            <p className="mt-2 text-3xl font-bold text-gray-950 dark:text-white">{invoices.length}</p>
          </div>
          <div className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">Paid Receipts</p>
            <p className="mt-2 text-3xl font-bold text-gray-950 dark:text-white">{invoices.filter((invoice) => invoice.status === 'Paid').length}</p>
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="border-b border-gray-200 dark:border-slate-800 p-5">
            <h3 className="text-lg font-bold text-gray-950 dark:text-white">Outstanding Fees and Payment History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-xs uppercase text-gray-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-5 py-3">Fee Type</th>
                  <th className="px-5 py-3">RRR</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Paid</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td className="px-5 py-8 text-center text-gray-500 dark:text-slate-400" colSpan={7}>
                      Loading invoices...
                    </td>
                  </tr>
                ) : (
                  invoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="px-5 py-4 font-semibold text-gray-950 dark:text-white">{invoice.invoiceNumber}</td>
                      <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{invoice.feeType}</td>
                      <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{invoice.rrr ?? 'Pending'}</td>
                      <td className="px-5 py-4 text-gray-700 dark:text-slate-300">NGN {invoice.amount.toLocaleString()}</td>
                      <td className="px-5 py-4 text-gray-700 dark:text-slate-300">NGN {invoice.amountPaid.toLocaleString()}</td>
                      <td className="px-5 py-4 text-gray-700 dark:text-slate-300">{invoice.status}</td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button type="button" className="btn btn-primary gap-2 px-3 py-2" disabled={invoice.status === 'Paid'} onClick={() => handlePay(invoice)}>
                            <CreditCard size={16} aria-hidden="true" />
                            Pay
                          </button>
                          <button type="button" className="btn btn-secondary gap-2 px-3 py-2" onClick={() => handleVerify(invoice)}>
                            <RefreshCw size={16} aria-hidden="true" />
                            Verify
                          </button>
                          <button type="button" className="btn btn-secondary gap-2 px-3 py-2" disabled={invoice.status !== 'Paid'} onClick={() => downloadReceipt(invoice)}>
                            <Download size={16} aria-hidden="true" />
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
        </section>
      </div>
    </PortalLayout>
  );
}
