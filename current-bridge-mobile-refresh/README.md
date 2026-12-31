
## Product Guide

Current is a front-end product prototype exploring a digital-asset-to-ZAR experience. It combines a public product site with a multi-tab demo dashboard. It is not a live financial service and must not be used to send funds or store sensitive information.

### How It Works (User Flow)

1. Landing page
    - The user explores the protocol overview, features, and security highlights.
    - Calls-to-action route to the terminal or whitepaper.

2. Authentication
    - The user enters an email address to create or reopen a local demo profile.
    - No server-side authentication, password verification, identity verification, or MPC signing is performed.

3. Terminal dashboard
    - The user can explore simulated swaps, balances, payment flows, and activity.
    - Demo state is persisted in browser localStorage; no funds move and no bank payment is initiated.

### Core Features

- Landing experience
   - High-impact hero section, protocol feature grid, and security callouts.
   - Marquee-style market banner for ambient activity.

- Swap terminal
   - Estimates illustrative conversions using public market-price data; it does not execute trades.
   - Displays sample volatility and local demo transaction states.
   - Writes each swap to the transaction ledger.

- Assets view
   - Snapshot of holdings and portfolio changes.
   - Uses live price data for valuations.

- Payments terminal
   - Simulated bill-payment and peer-transfer flows; no external payment is sent.
   - Saved payees and recurring payments for faster settlement.

- Activity ledger
   - Expandable transaction records with status and details.

- AI advisor (Ci)
   - Optional Gemini-powered advisor for contextual insights.
   - Gracefully degrades when no API key is set.

### Data and Persistence

- All user data is stored locally in the browser using localStorage.
- This includes balances, transactions, saved payees, and recurring schedules.
- The status indicator reflects local browser persistence only, not a remote ledger or financial network.

### API Usage

- Live price quotes and historical data are fetched from Coingecko.
- Gemini is used only for optional AI advisor responses.
- If no Gemini key is provided, AI features show an offline message.

## C Project Description

Current is a premium front-end prototype exploring a digital-asset-to-ZAR product experience. It combines a public site with a local demo dashboard for illustrative swaps, ZAR payment flows, asset balances, and activity. It is not an authenticated financial terminal or a live bridge.

### What It Does Today

- Landing experience with protocol messaging, features, and security highlights.
- Email-based sign-in that creates a local session profile.
- Swap terminal that displays illustrative conversion estimates using public price feeds.
- Payments terminal with simulated bill and peer-transfer workflows.
- Activity ledger with expandable transaction details.
- Optional AI advisor (Ci) for contextual insights.

### What It Will Do When Fully Built

- Real authentication and KYC flow with verified user profiles.
- Bank-grade transaction processing and external settlement rails.
- Real card issuance and card management workflows.
- Live on-chain transaction tracking and explorer links.
- Production-grade analytics, alerts, and compliance reporting.

### Tech Stack and Tools

- Frontend: React + TypeScript
- Build tooling: Vite
- Styling: Tailwind CSS (compiled with PostCSS) + custom CSS utilities
- Mobile: installable PWA with an Add to Home Screen option
- Animation: Framer Motion
- Charts: Recharts
- Icons: Lucide React
- AI: Google Gemini (optional, via API key)
- Data persistence (demo): Browser localStorage


## Prototype limitations and safety

- Do not enter real passwords, banking credentials, identity documents, seed phrases, or other sensitive information.
- Authentication is a local demo profile flow. The password field is not verified or stored by a secure authentication service.
- Balances, swaps, payments, card features, KYC states, and transaction confirmations are illustrative UI state only. They do not represent real funds, completed settlements, issued cards, or verified identities.
- Browser localStorage is not a secure financial data store. Clearing browser data may remove the demo profile and activity.
- Public market prices may be retrieved from CoinGecko. Price availability does not imply trading or settlement capability.
- Before any public financial launch, implement and independently review authentication, custody or wallet architecture, KYC/AML, payment integrations, transaction controls, privacy, security, and applicable regulatory obligations.
