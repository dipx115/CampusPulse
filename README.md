# CampusPulse — Smart Student Digital Wallet & Spending Insights

**Zura Hack: Beta Edition Submission · Fintech & Payments Track**

CampusPulse is a mobile-first smart student digital wallet built for Nigerian university students. It combines everyday Nigerian payment flows with a live **Next Payday** spending-cap calculator, automated days-until-broke alerts, and one-click downloadable PDF financial reports.

---

## Demo Mode Notice

**Demo Mode • Virtual Funds:** All wallet balances, bank transfers, airtime/data purchases, electricity meter tokens, and transaction receipts in CampusPulse operate strictly with **simulated virtual funds** persisted locally in your browser's `localStorage`. No real banking rails are connected, no real money is moved, and no login or backend server is required.

---

## Key Features

- **Next Payday & Daily Spending-Cap Calculator:** Set your next allowance or salary date and expected income to compute your live **Daily Safe Cap** (`Available Balance ÷ Days Until Payday`), paired with instant **On Track** or **Over Cap** status indicators.
- **Days-Until-Broke Alerts & Runway Forecast:** Tracks your daily burn rate in Nigerian Naira (₦) and warns you when current spending will exhaust your balance before your next payday.
- **Nigerian Payment & Ingestion Flows (with 4-Digit Demo PIN Confirmation):**
  - **Airtime:** Branded MTN, Airtel, Glo, and 9mobile selectors, 11-digit phone prefix auto-detection, quick amount presets, and 2% demo cashback.
  - **Data Bundles:** Network and phone selection with Daily, Weekly, Monthly, and Night/Campus bundle tiers.
  - **To Bank Transfer:** Nigerian bank selection with simulated 10-digit account name lookup, narration, and spending category tags.
  - **Electricity / Bills:** Disco selection (`IKEDC`, `EKEDC`, `IBEDC`, `AEDC`), Prepaid/Postpaid meter modes, and generated 20-digit prepaid meter tokens on receipts.
  - **Food & Transport Quick-Pay:** One-tap campus presets for shuttle/danfo fares, rideshares, eateries, printing, and groceries.
  - **Import Bank SMS / CSV:** Regex parser for raw Nigerian bank SMS alerts (with sample chips) and `.csv` statement bulk import.
- **Transaction History & Bank Receipts:** Searchable, filterable ledger where clicking any transaction opens a full receipt modal supporting binary `.pdf` receipt downloads, sharing, recategorization, and deletion with live balance updates.
- **Direct PDF Daily Report & Cost-Cutting Advisor:** Interactive Recharts category breakdown, Payday Runway Check, rule-based cost-cutting recommendations tailored to your top spending categories, CSV export, and direct binary PDF generation (`CampusPulse-Report-YYYY-MM-DD.pdf`).

---

## Tech Stack & Architecture

### Core Packages
- **UI & Framework:** `react` (`^19.0.1`), `react-dom` (`^19.0.1`), `typescript` (`^7.0.2`), `vite` (`^8.3.0`)
- **Styling & Icons:** `tailwindcss` (`^4.3.3`), `@tailwindcss/vite` (`^4.3.3`), `lucide-react` (`^0.546.0`)
- **Charts & Analytics:** `recharts` (`^3.11.3`)
- **PDF Generation:** `jspdf` (`^4.2.1`), `jspdf-autotable` (`^5.0.9`)
- **Persistence:** Browser `localStorage` (`balance`, `weeklyBudget`, `payday`, `transactions`, `hideBalance`)

### Project Structure

```text
.
├── index.html                   # App shell, metadata, and typography links
├── metadata.json                # Application manifest
├── package.json                 # Dependencies and Vite scripts
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite bundler and optimizeDeps config
└── src
    ├── App.tsx                  # Root shell, navigation, state & localStorage sync
    ├── index.css                # Tailwind v4 setup and tabular-numerals utilities
    ├── main.tsx                 # React entry point
    ├── types
    │   └── finance.ts           # TypeScript interfaces for wallet, payday, and receipts
    ├── utils
    │   └── finance.ts           # Payday cap math, SMS/CSV parsers, PDF & CSV exporters
    └── components
        ├── CategoryIcon.tsx     # Category icons and color mappings
        ├── HistoryView.tsx      # Searchable & filterable transaction ledger
        ├── HomeView.tsx         # Wallet card, Next Payday cap card, and quick services
        ├── PaydayModal.tsx      # Next Payday date & expected income editor
        ├── PinModal.tsx         # 4-digit demo PIN confirmation keypad
        ├── ReceiptModal.tsx     # Transaction receipt modal with PDF download & actions
        ├── ReportView.tsx       # Daily financial review, Recharts chart & PDF export
        ├── ServicesView.tsx     # 6-tab Nigerian banking & SMS/CSV import flows
        ├── ToastContainer.tsx   # In-app debit/credit alert toast notifications
        └── TopUpModal.tsx       # Add Money & Weekly Budget modal
```

---

## Quick Start

Run CampusPulse locally on port `3000`:

```bash
git clone https://github.com/campuspulse/campuspulse.git
cd campuspulse
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

> **Note for Judges:** Click **"Load Demo Student Week"** at the top of the **Home** screen to populate 12 realistic campus transactions, active Payday Safe Cap warnings, Recharts category breakdowns, and ready-to-export PDF reports in one click. Use **"Reset"** at any time to restore the initial ₦25,000 virtual balance.

---

## AI & Tool Credits (Zura Hack Rule 03)

- **AI Development Assistant:** Built with **Google AI Studio (Build Mode)** for application architecture, TypeScript implementation, UI layout, and PDF export integration.
- **Open-Source Libraries:** React, Vite, Tailwind CSS, Lucide React, Recharts, jsPDF, jsPDF-AutoTable, and TypeScript.
