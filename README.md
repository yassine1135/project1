# Devisly · Moroccan quote builder

A French-language TypeScript app for freelancers pricing work in Moroccan dirhams. Edit a sample quote, see totals as you type and save a clean A4 PDF through the browser print dialog.

[Open in StackBlitz](https://stackblitz.com/github/yassine1135/project1) · [Calculation tests](tests/money.test.mjs) · [Browser checks](tests/browser.mjs)

![Devisly editor and live quote preview](preview.png)

## Try it in a minute

1. In the example, change **Remise** to 10%. The total drops from 9,900 to 8,910 DH.
2. Reload the page to check persistence. Add or remove a service.
3. Choose **Exporter en PDF** and select **Save as PDF**. Disable browser headers and footers for a clean page.
4. **Nouveau** replaces the current quote after confirmation and keeps the seller's details.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Run the following in a second terminal while Vite is listening on localhost:5173.

```sh
npm test
npm run build
npx playwright install chromium
node tests/browser.mjs
```

The browser script refreshes preview.png and writes a sample PDF under test-results/. Set CHROME to a system Chromium executable if preferred. The production build in dist/ can be served from a subdirectory.

## Design decisions

- **Money** — integer quantities and centimes avoid accumulating floating-point errors. Discount is rounded half up on the subtotal, then VAT is rounded on the discounted amount. Both rates are adjustable. The sample rate is illustrative. Check the applicable rate before sending a quote.
- **Rendering** — the same HTML preview is printed using a dedicated stylesheet. The browser handles page layout and text stays selectable. User text is inserted with textContent.
- **Storage** — one draft lives in localStorage on the current browser profile. The app has no backend, analytics or third-party font requests. Anyone with access to that profile can read the draft. Clearing site data removes it. Use fictional data in online development environments.
- **Scope** — this is a quote builder. Multi-device sync, invoice management and tax filing are outside this version.
