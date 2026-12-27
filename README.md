# InvoiceFlow · Devisly

A French-language quote-to-invoice demo for Moroccan freelancers. Convert an approved quote into a numbered snapshot, print it as PDF and track payment manually. The dashboard prepares a follow-up when the due date passes and a thank-you note after payment.

![Invoice dashboard](invoice.png)

## Run with Node.js 24

```sh
git clone --branch invoiceflow --single-branch https://github.com/yassine1135/project1.git
cd project1
npm ci
npm run dev
```

Choose **Créer la facture**. Try editing the quote and converting it again with the same reference. The existing invoice opens with its original items. For a new invoice, change the reference. Select **Exporter en PDF** and choose Save as PDF in the print dialog.

## Verification

Run npm test and npm run build. To check the production build, run npx playwright install chromium and npx vite preview --host 127.0.0.1 --port 5186. In another terminal run node tests/flow.mjs. The test checks duplicate handling, payment persistence, overdue drafts and mobile width, then saves a screenshot and a sample PDF.

## Scope

Single browser profile and one active editing tab. The quote and invoice history are in localStorage. Clearing browser data erases them and resets numbering. Use fictional data. This portfolio prototype has no accounting certification, cross-device sync, payment processing or outbound email. Review tax and legal fields before adapting it for business use.
