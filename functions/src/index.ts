import { createHash } from 'node:crypto';
import * as admin from 'firebase-admin';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';

admin.initializeApp();

const db = admin.firestore();

const remitaMerchantId = defineSecret('REMITA_MERCHANT_ID');
const remitaApiKey = defineSecret('REMITA_API_KEY');
const remitaServiceTypeId = defineSecret('REMITA_SERVICE_TYPE_ID');
const remitaBaseUrl = defineString('REMITA_BASE_URL', { default: 'https://login.remita.net' });
const appPaymentReturnUrl = defineString('APP_PAYMENT_RETURN_URL', { default: 'http://localhost:3000/#/student/pay-fees' });

interface CreateInvoiceData {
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
  RRR?: string;
  rrr?: string;
  status?: string;
  statuscode?: string;
  statusCode?: string;
  message?: string;
}

interface RemitaStatusResponse {
  RRR?: string;
  rrr?: string;
  amount?: string | number;
  status?: string;
  statuscode?: string;
  statusCode?: string;
  message?: string;
  transactiontime?: string;
}

function sha512(value: string): string {
  return createHash('sha512').update(value).digest('hex');
}

function requireAdmin(context: { auth?: { uid: string; token: admin.auth.DecodedIdToken } }) {
  if (!context.auth) {
    throw new HttpsError('unauthenticated', 'Sign in is required.');
  }

  const role = context.auth.token.role;
  if (!['admin', 'super_admin'].includes(String(role))) {
    throw new HttpsError('permission-denied', 'Only admins can manage invoices.');
  }
}

function requireSignedIn(context: { auth?: { uid: string; token: admin.auth.DecodedIdToken } }) {
  if (!context.auth) {
    throw new HttpsError('unauthenticated', 'Sign in is required.');
  }
}

function invoiceNumber(): string {
  return `INV-${Date.now()}`;
}

function receiptNumber(): string {
  return `RCT-${Date.now()}`;
}

async function callRemitaInit(data: CreateInvoiceData, orderId: string) {
  const merchantId = remitaMerchantId.value();
  const apiKey = remitaApiKey.value();
  const serviceTypeId = remitaServiceTypeId.value();
  const amount = String(data.amount);
  const apiHash = sha512(`${merchantId}${serviceTypeId}${orderId}${amount}${apiKey}`);

  const response = await fetch(`${remitaBaseUrl.value()}/remita/exapp/api/v1/send/api/echannelsvc/merchant/api/paymentinit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `remitaConsumerKey=${merchantId},remitaConsumerToken=${apiHash}`,
    },
    body: JSON.stringify({
      serviceTypeId,
      amount,
      orderId,
      payerName: data.studentName,
      payerEmail: `${data.studentId}@school.local`,
      payerPhone: '08000000000',
      description: `${data.feeType} - ${data.session} ${data.semester}`,
      returnUrl: appPaymentReturnUrl.value(),
    }),
  });

  if (!response.ok) {
    throw new HttpsError('internal', `Remita RRR generation failed with HTTP ${response.status}.`);
  }

  return (await response.json()) as RemitaInitResponse;
}

export const createRemitaInvoice = onCall(
  { secrets: [remitaMerchantId, remitaApiKey, remitaServiceTypeId] },
  async (request) => {
    requireAdmin(request);

    const data = request.data as CreateInvoiceData;
    if (!data.studentId || !data.studentName || !data.amount || !data.feeType || !data.session || !data.semester) {
      throw new HttpsError('invalid-argument', 'Student, amount, fee type, session, and semester are required.');
    }

    const existing = await db
      .collection('feeInvoices')
      .where('studentId', '==', data.studentId)
      .where('feeType', '==', data.feeType)
      .where('session', '==', data.session)
      .where('semester', '==', data.semester)
      .where('status', 'in', ['Pending', 'Partial', 'Paid'])
      .limit(1)
      .get();

    if (!existing.empty) {
      throw new HttpsError('already-exists', 'An invoice already exists for this student and fee period.');
    }

    const orderId = invoiceNumber();
    const remitaResponse = await callRemitaInit(data, orderId);
    const rrr = remitaResponse.RRR ?? remitaResponse.rrr;

    if (!rrr) {
      throw new HttpsError('internal', remitaResponse.message ?? 'Remita did not return an RRR.');
    }

    const invoiceRef = await db.collection('feeInvoices').add({
      ...data,
      invoiceNumber: orderId,
      rrr,
      amountPaid: 0,
      status: 'Pending',
      dateCreated: new Date().toISOString(),
      createdBy: request.auth?.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await db.collection('remitaTransactions').add({
      invoiceId: invoiceRef.id,
      studentId: data.studentId,
      studentName: data.studentName,
      invoiceNumber: orderId,
      rrr,
      amount: data.amount,
      status: 'Pending',
      remitaStatus: remitaResponse.status ?? remitaResponse.statuscode ?? remitaResponse.statusCode ?? 'RRR_GENERATED',
      createdAt: new Date().toISOString(),
    });

    return {
      invoiceId: invoiceRef.id,
      invoiceNumber: orderId,
      rrr,
      paymentUrl: `${remitaBaseUrl.value()}/remita/ecomm/finalize.reg?rrr=${rrr}`,
    };
  },
);

async function verifyWithRemita(rrr: string): Promise<RemitaStatusResponse> {
  const merchantId = remitaMerchantId.value();
  const apiKey = remitaApiKey.value();
  const apiHash = sha512(`${rrr}${apiKey}${merchantId}`);
  const response = await fetch(`${remitaBaseUrl.value()}/remita/ecomm/${merchantId}/${rrr}/${apiHash}/status.reg`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new HttpsError('internal', `Remita verification failed with HTTP ${response.status}.`);
  }

  return (await response.json()) as RemitaStatusResponse;
}

function remitaStatusToInvoiceStatus(response: RemitaStatusResponse): 'Paid' | 'Pending' | 'Failed' {
  const code = response.status ?? response.statuscode ?? response.statusCode;
  if (['00', '01', 'SUCCESS', 'SUCCESSFUL'].includes(String(code).toUpperCase())) {
    return 'Paid';
  }
  if (['021', '025', 'PENDING'].includes(String(code).toUpperCase())) {
    return 'Pending';
  }
  return 'Failed';
}

async function markInvoiceFromRemita(invoiceId: string, rrr: string, response: RemitaStatusResponse) {
  const invoiceRef = db.collection('feeInvoices').doc(invoiceId);
  const invoiceDoc = await invoiceRef.get();

  if (!invoiceDoc.exists) {
    throw new HttpsError('not-found', 'Invoice was not found.');
  }

  const invoice = invoiceDoc.data()!;
  if (invoice.status === 'Paid') {
    return { status: 'Paid', receiptId: invoice.receiptId as string | undefined };
  }

  if (invoice.rrr !== rrr) {
    throw new HttpsError('failed-precondition', 'RRR does not match this invoice.');
  }

  const status = remitaStatusToInvoiceStatus(response);
  const paidAmount = status === 'Paid' ? Number(response.amount ?? invoice.amount) : Number(invoice.amountPaid ?? 0);
  let receiptId = invoice.receiptId as string | undefined;

  await db.runTransaction(async (transaction) => {
    const freshInvoice = await transaction.get(invoiceRef);
    const freshData = freshInvoice.data();
    if (!freshData || freshData.status === 'Paid') {
      receiptId = freshData?.receiptId;
      return;
    }

    transaction.update(invoiceRef, {
      status,
      amountPaid: paidAmount,
      paidAt: status === 'Paid' ? new Date().toISOString() : freshData.paidAt ?? null,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const transactionRef = db.collection('remitaTransactions').doc();
    transaction.set(transactionRef, {
      invoiceId,
      studentId: freshData.studentId,
      studentName: freshData.studentName,
      invoiceNumber: freshData.invoiceNumber,
      rrr,
      amount: paidAmount,
      status,
      remitaStatus: response.status ?? response.statuscode ?? response.statusCode ?? null,
      paymentDate: response.transactiontime ?? new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });

    if (status === 'Paid') {
      const receiptRef = db.collection('receipts').doc();
      receiptId = receiptRef.id;
      transaction.set(receiptRef, {
        receiptNumber: receiptNumber(),
        invoiceId,
        invoiceNumber: freshData.invoiceNumber,
        studentId: freshData.studentId,
        studentName: freshData.studentName,
        rrr,
        amountPaid: paidAmount,
        paymentDate: response.transactiontime ?? new Date().toISOString(),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      transaction.update(invoiceRef, { receiptId });
    }
  });

  return { status, receiptId };
}

export const verifyRemitaPayment = onCall(
  { secrets: [remitaMerchantId, remitaApiKey] },
  async (request) => {
    requireSignedIn(request);
    const { invoiceId, rrr } = request.data as { invoiceId?: string; rrr?: string };
    if (!invoiceId || !rrr) {
      throw new HttpsError('invalid-argument', 'Invoice ID and RRR are required.');
    }

    const remitaResponse = await verifyWithRemita(rrr);
    return markInvoiceFromRemita(invoiceId, rrr, remitaResponse);
  },
);

export const remitaWebhook = onRequest(
  { secrets: [remitaMerchantId, remitaApiKey] },
  async (request, response) => {
    if (request.method !== 'POST') {
      response.status(405).send('Method not allowed');
      return;
    }

    const rrr = String(request.body?.rrr ?? request.body?.RRR ?? '');
    const invoiceId = String(request.body?.invoiceId ?? '');
    const callbackHash = String(request.header('x-remita-signature') ?? request.body?.hash ?? '');
    const expectedHash = sha512(`${rrr}${remitaApiKey.value()}${remitaMerchantId.value()}`);

    if (!rrr || !invoiceId || callbackHash !== expectedHash) {
      response.status(401).send('Invalid Remita callback');
      return;
    }

    const remitaResponse = await verifyWithRemita(rrr);
    const result = await markInvoiceFromRemita(invoiceId, rrr, remitaResponse);
    response.status(200).json(result);
  },
);
