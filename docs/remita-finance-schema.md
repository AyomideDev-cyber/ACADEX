# Remita Finance Schema

## Collections

### feeInvoices

| Field | Type | Notes |
| --- | --- | --- |
| studentId | string | Firebase user UID or school student ID |
| studentName | string | Display name used on invoice and receipt |
| department | string | Used for analytics |
| faculty | string | Used for analytics |
| amount | number | Invoice amount in NGN |
| amountPaid | number | Amount confirmed by Remita |
| feeType | string | Example: School Fees, Development Levy |
| session | string | Example: 2025/2026 |
| semester | string | Example: First |
| invoiceNumber | string | Internal invoice reference |
| rrr | string | Remita Retrieval Reference |
| status | string | Pending, Paid, Partial, Failed |
| dateCreated | string | ISO date |
| paidAt | string | ISO date when confirmed paid |
| receiptId | string | Linked receipts document ID |
| createdBy | string | Admin UID |
| createdAt | timestamp | Server timestamp |
| updatedAt | timestamp | Server timestamp |

### remitaTransactions

| Field | Type | Notes |
| --- | --- | --- |
| invoiceId | string | Linked feeInvoices document ID |
| studentId | string | Student UID or school ID |
| studentName | string | Student display name |
| invoiceNumber | string | Internal invoice reference |
| rrr | string | Remita Retrieval Reference |
| amount | number | Amount confirmed or attempted |
| channel | string | card, bank_transfer, ussd, bank_branch |
| status | string | Pending, Paid, Partial, Failed |
| remitaStatus | string | Raw Remita status code |
| paymentDate | string | Remita transaction time |
| createdAt | string | ISO date |

### receipts

| Field | Type | Notes |
| --- | --- | --- |
| receiptNumber | string | Internal receipt reference |
| invoiceId | string | Linked feeInvoices document ID |
| invoiceNumber | string | Internal invoice reference |
| studentId | string | Student UID or school ID |
| studentName | string | Student display name |
| rrr | string | Remita Retrieval Reference |
| amountPaid | number | Confirmed amount |
| paymentDate | string | Payment confirmation date |
| downloadUrl | string | Optional Firebase Storage URL |
| createdAt | timestamp | Server timestamp |

## Cloud Functions

| Function | Type | Purpose |
| --- | --- | --- |
| createRemitaInvoice | callable | Admin-only invoice creation and RRR generation |
| verifyRemitaPayment | callable | Checks Remita status and updates Firestore |
| remitaWebhook | HTTP | Validates Remita callback and updates payment state |

## Required Secrets

Set these with Firebase Functions secrets/config before deployment:

```bash
firebase functions:secrets:set REMITA_MERCHANT_ID
firebase functions:secrets:set REMITA_API_KEY
firebase functions:secrets:set REMITA_SERVICE_TYPE_ID
```

Set non-secret params in `functions/.env` or deployment configuration:

```env
REMITA_BASE_URL=https://login.remita.net
APP_PAYMENT_RETURN_URL=https://your-domain.example/#/student/pay-fees
```
