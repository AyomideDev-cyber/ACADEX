import { addDoc, collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, functions, storage } from '@/lib/firebase';
import type { FeeInvoice, FeeReceipt, FinanceSummary, InvoiceStatus, RemitaTransaction } from '@/features/finance/types';
import { demoFinanceSummary, demoInvoices, demoReceipts, demoTransactions } from '@/features/finance/data/demoFinanceData';

interface CreateInvoiceInput {
  studentId: string;
  studentName: string;
  amount: number;
  feeType: string;
  session: string;
  semester: string;
  department?: string;
  faculty?: string;
}

interface RemitaInitResponse {
  invoiceId: string;
  invoiceNumber: string;
  rrr: string;
  paymentUrl: string;
}

const invoicesCollection = collection(db, 'feeInvoices');
const transactionsCollection = collection(db, 'remitaTransactions');
const receiptsCollection = collection(db, 'receipts');

function toInvoice(data: Record<string, unknown>, id: string): FeeInvoice {
  return {
    id,
    studentId: String(data.studentId ?? ''),
    studentName: String(data.studentName ?? ''),
    department: data.department ? String(data.department) : undefined,
    faculty: data.faculty ? String(data.faculty) : undefined,
    amount: Number(data.amount ?? 0),
    amountPaid: Number(data.amountPaid ?? 0),
    feeType: String(data.feeType ?? ''),
    session: String(data.session ?? ''),
    semester: String(data.semester ?? ''),
    invoiceNumber: String(data.invoiceNumber ?? ''),
    rrr: data.rrr ? String(data.rrr) : undefined,
    status: String(data.status ?? 'Pending') as InvoiceStatus,
    dateCreated: String(data.dateCreated ?? ''),
    paidAt: data.paidAt ? String(data.paidAt) : undefined,
    receiptId: data.receiptId ? String(data.receiptId) : undefined,
  };
}

export async function fetchInvoices(): Promise<FeeInvoice[]> {
  try {
    const snapshot = await getDocs(query(invoicesCollection, orderBy('dateCreated', 'desc')));
    return snapshot.docs.map((invoiceDoc) => toInvoice(invoiceDoc.data(), invoiceDoc.id));
  } catch {
    return demoInvoices;
  }
}

export async function fetchStudentInvoices(studentId: string): Promise<FeeInvoice[]> {
  try {
    const snapshot = await getDocs(query(invoicesCollection, where('studentId', '==', studentId)));
    const invoices = snapshot.docs.map((invoiceDoc) => toInvoice(invoiceDoc.data(), invoiceDoc.id));
    return invoices.length > 0 ? invoices : demoInvoices.filter((invoice) => invoice.studentId === studentId);
  } catch {
    return demoInvoices.filter((invoice) => invoice.studentId === studentId);
  }
}

export async function fetchTransactions(): Promise<RemitaTransaction[]> {
  try {
    const snapshot = await getDocs(query(transactionsCollection, orderBy('createdAt', 'desc')));
    return snapshot.docs.map((transactionDoc) => ({
      id: transactionDoc.id,
      ...(transactionDoc.data() as Omit<RemitaTransaction, 'id'>),
    }));
  } catch {
    return demoTransactions;
  }
}

export async function fetchReceipts(): Promise<FeeReceipt[]> {
  try {
    const snapshot = await getDocs(query(receiptsCollection, orderBy('paymentDate', 'desc')));
    return snapshot.docs.map((receiptDoc) => ({
      id: receiptDoc.id,
      ...(receiptDoc.data() as Omit<FeeReceipt, 'id'>),
    }));
  } catch {
    return demoReceipts;
  }
}

export async function createInvoice(input: CreateInvoiceInput): Promise<RemitaInitResponse> {
  const createRemitaInvoice = httpsCallable<CreateInvoiceInput, RemitaInitResponse>(functions, 'createRemitaInvoice');
  const response = await createRemitaInvoice(input);
  return response.data;
}

export async function createLocalInvoice(input: CreateInvoiceInput): Promise<string> {
  const invoiceNumber = `INV-${Date.now()}`;
  const invoice = await addDoc(invoicesCollection, {
    ...input,
    amountPaid: 0,
    invoiceNumber,
    status: 'Pending',
    dateCreated: new Date().toISOString(),
    createdAt: serverTimestamp(),
  });

  return invoice.id;
}

export async function verifyPayment(invoiceId: string, rrr: string): Promise<{ status: InvoiceStatus; receiptId?: string }> {
  const verifyRemitaPayment = httpsCallable<{ invoiceId: string; rrr: string }, { status: InvoiceStatus; receiptId?: string }>(
    functions,
    'verifyRemitaPayment',
  );
  const response = await verifyRemitaPayment({ invoiceId, rrr });
  return response.data;
}

export async function markManualPayment(invoice: FeeInvoice): Promise<void> {
  await updateDoc(doc(db, 'feeInvoices', invoice.id), {
    amountPaid: invoice.amount,
    status: 'Paid',
    paidAt: new Date().toISOString(),
    updatedAt: serverTimestamp(),
  });
}

export function calculateFinanceSummary(invoices: FeeInvoice[]): FinanceSummary {
  if (invoices.length === 0) {
    return demoFinanceSummary;
  }

  const totalCollected = invoices.reduce((sum, invoice) => sum + invoice.amountPaid, 0);
  const outstandingBalance = invoices.reduce((sum, invoice) => sum + Math.max(invoice.amount - invoice.amountPaid, 0), 0);

  const revenueByDepartment = Object.entries(
    invoices.reduce<Record<string, number>>((acc, invoice) => {
      const key = invoice.department ?? 'Unassigned';
      acc[key] = (acc[key] ?? 0) + invoice.amountPaid;
      return acc;
    }, {}),
  ).map(([name, amount]) => ({ name, amount }));

  const revenueByFaculty = Object.entries(
    invoices.reduce<Record<string, number>>((acc, invoice) => {
      const key = invoice.faculty ?? 'Unassigned';
      acc[key] = (acc[key] ?? 0) + invoice.amountPaid;
      return acc;
    }, {}),
  ).map(([name, amount]) => ({ name, amount }));

  return {
    totalCollected,
    outstandingBalance,
    receiptCount: invoices.filter((invoice) => invoice.status === 'Paid').length,
    revenueByDepartment,
    revenueByFaculty,
    monthlyTrends: demoFinanceSummary.monthlyTrends,
  };
}

export async function generateReceiptPdf(invoice: FeeInvoice): Promise<Blob> {
  const { default: jsPDF } = await import('jspdf');
  const pdf = new jsPDF();
  const receiptNumber = invoice.receiptId ?? `RCT-${invoice.invoiceNumber}`;

  pdf.setFontSize(18);
  pdf.text('Acadex Smart School', 20, 22);
  pdf.setFontSize(12);
  pdf.text('Official Payment Receipt', 20, 32);
  pdf.line(20, 38, 190, 38);

  const rows = [
    ['Receipt Number', receiptNumber],
    ['Student Name', invoice.studentName],
    ['Student ID', invoice.studentId],
    ['Invoice Number', invoice.invoiceNumber],
    ['RRR', invoice.rrr ?? 'Pending generation'],
    ['Fee Type', invoice.feeType],
    ['Session', invoice.session],
    ['Semester', invoice.semester],
    ['Amount Paid', `NGN ${invoice.amountPaid.toLocaleString()}`],
    ['Payment Date', invoice.paidAt ?? new Date().toISOString()],
  ];

  rows.forEach(([label, value], index) => {
    const y = 52 + index * 10;
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${label}:`, 20, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(value, 70, y);
  });

  pdf.text('Generated by Acadex Finance Module', 20, 170);
  return pdf.output('blob');
}

export async function uploadReceiptPdf(invoice: FeeInvoice): Promise<string> {
  const receiptBlob = await generateReceiptPdf(invoice);
  const receiptPath = `receipts/${invoice.studentId}/${invoice.invoiceNumber}.pdf`;
  const receiptRef = ref(storage, receiptPath);
  await uploadBytes(receiptRef, receiptBlob, {
    contentType: 'application/pdf',
    customMetadata: { owner: invoice.studentId, invoiceId: invoice.id },
  });

  return getDownloadURL(receiptRef);
}

export async function downloadReceipt(invoice: FeeInvoice): Promise<void> {
  const blob = await generateReceiptPdf(invoice);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${invoice.invoiceNumber}-receipt.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportInvoicesCsv(invoices: FeeInvoice[], filename = 'payment-report.csv') {
  const headers = ['Student', 'Student ID', 'Invoice', 'RRR', 'Fee Type', 'Amount', 'Amount Paid', 'Status'];
  const rows = invoices.map((invoice) => [
    invoice.studentName,
    invoice.studentId,
    invoice.invoiceNumber,
    invoice.rrr ?? '',
    invoice.feeType,
    invoice.amount,
    invoice.amountPaid,
    invoice.status,
  ]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
