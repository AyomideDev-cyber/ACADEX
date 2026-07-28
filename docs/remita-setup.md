# Remita Setup

## 1. Install Functions Dependencies

```bash
cd functions
npm install
```

## 2. Configure Secrets

```bash
firebase functions:secrets:set REMITA_MERCHANT_ID
firebase functions:secrets:set REMITA_API_KEY
firebase functions:secrets:set REMITA_SERVICE_TYPE_ID
```

## 3. Configure Non-Secret Parameters

Create `functions/.env` for local emulation:

```env
REMITA_BASE_URL=https://login.remita.net
APP_PAYMENT_RETURN_URL=https://your-domain.example/#/student/pay-fees
```

Use Remita demo/sandbox base URLs while testing, then switch to the live URL after Remita activates the merchant profile.

## 4. Deploy Backend

```bash
cd functions
npm run build
cd ..
firebase deploy --only functions,firestore:rules,storage
```

## 5. Callback URL

Configure the Remita merchant callback/webhook URL to:

```text
https://<region>-<project-id>.cloudfunctions.net/remitaWebhook
```

The webhook validates the callback hash, verifies the RRR with Remita, updates `feeInvoices`, writes `remitaTransactions`, and creates a `receipts` record after successful payment.
