# EduVora Pay v7 — Zero-Scroll Payment Gateway Shell (React + Vite + Tailwind CSS)

Aligned directly with the EduVora Dashboard design system (`#F8F9FE` canvas, `#5B1FF6` active pill rail, crisp `#FFFFFF` surface, `#EAECF4` hairline borders), featuring borderless inline payment icons (`Paytm`, `PhonePe`, `GPay`, `BHIM`, `CRED`, `Mastercard`, `RuPay`, `Visa` + `& more`), zero vertical scrollbar on desktop, and 100% i18n copy in `src/assets/i18n/en.json`.

## Quick Start

```bash
npm install
npm run dev
```

## Local Preview Without Backend (`DEV` Mode Only)

Open `http://localhost:5174`, press **F12 → Console**, and run:

```javascript
sessionStorage.setItem(
  'eduvora_mock_session',
  JSON.stringify({
    mid: 'TEST_MID_123',
    orderId: 'EDV_TEST_1001',
    txnToken: 'MOCK_TXN_TOKEN',
    amount: '999.00',
    packageName: 'EduVora Pro Bundle',
    customerName: 'Priya Sharma',
    customerEmail: 'priya@eduvora.com',
  })
);
sessionStorage.setItem('eduvora_mock_status', 'PENDING');
window.location.href = '/checkout/test-session';
```
