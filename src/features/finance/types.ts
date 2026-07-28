export type InvoiceStatus = 'Pending' | 'Paid' | 'Partial' | 'Failed';
export type PaymentChannel = 'card' | 'bank_transfer' | 'ussd' | 'bank_branch';

export interface FeeInvoice {
  id: string;
  studentId: string;
  studentName: string;
  department?: string;
  faculty?: string;
  amount: number;
  amountPaid: number;
  feeType: string;
  session: string;
  semester: string;
  invoiceNumber: string;
  rrr?: string;
  status: InvoiceStatus;
  dateCreated: string;
  paidAt?: string;
  receiptId?: string;
}

export interface RemitaTransaction {
  id: string;
  invoiceId: string;
  studentId: string;
  studentName: string;
  invoiceNumber: string;
  rrr: string;
  amount: number;
  channel?: PaymentChannel;
  status: InvoiceStatus;
  remitaStatus?: string;
  paymentDate?: string;
  createdAt: string;
}

export interface FeeReceipt {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  rrr: string;
  amountPaid: number;
  paymentDate: string;
  downloadUrl?: string;
}

export interface FinanceSummary {
  totalCollected: number;
  outstandingBalance: number;
  receiptCount: number;
  revenueByDepartment: Array<{ name: string; amount: number }>;
  revenueByFaculty: Array<{ name: string; amount: number }>;
  monthlyTrends: Array<{ month: string; amount: number }>;
}
