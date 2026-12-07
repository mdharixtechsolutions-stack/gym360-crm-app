# Gym360 - Full-Stack Gym Management System

Gym360 is a world-class, full-stack gym and athletic performance facility management platform built with React, Node.js/Express, and MySQL.

---

## 🏗️ Architecture & Project Structure

```text
gym360-project/
│
├── client/                      # Frontend (React.js - Vite)
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/          # UI Components (.jsx)
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── DashboardCard.jsx
│   │   │   └── AnalyticsChart.jsx
│   │   ├── pages/               # Pages (.jsx)
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Members.jsx
│   │   │   ├── Trainers.jsx
│   │   │   ├── Packages.jsx
│   │   │   ├── Billing.jsx
│   │   │   ├── Inventory.jsx
│   │   │   └── Attendance.jsx
│   │   ├── services/            # API Service Layer (.js)
│   │   │   └── api.js
│   │   ├── App.jsx              # Main App Component
│   │   ├── main.jsx             # React Entry Point
│   │   └── index.css            # Light theme styles (#F8FAFC, #FFFFFF)
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                      # Backend (Node.js & Express)
│   ├── config/
│   │   └── db.js                # MySQL connection pool (mysql2/promise)
│   ├── controllers/             # Business Logic (.js)
│   │   ├── memberController.js
│   │   ├── billingController.js
│   │   ├── trainerController.js
│   │   ├── packageController.js
│   │   ├── attendanceController.js
│   │   ├── inventoryController.js
│   │   ├── supplierController.js
│   │   ├── purchaseController.js
│   │   ├── productSaleController.js
│   │   ├── voucherController.js
│   │   ├── accountController.js
│   │   └── dashboardController.js
│   ├── routes/                  # REST API Endpoints (.js)
│   │   ├── memberRoutes.js
│   │   ├── billingRoutes.js
│   │   ├── trainerRoutes.js
│   │   ├── packageRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── inventoryRoutes.js
│   │   ├── supplierRoutes.js
│   │   ├── purchaseRoutes.js
│   │   ├── productSaleRoutes.js
│   │   ├── voucherRoutes.js
│   │   ├── accountRoutes.js
│   │   └── dashboardRoutes.js
│   ├── database/
│   │   └── schema.sql           # Complete MySQL Table definitions
│   ├── .env.example             # Database credentials & port
│   ├── server.js                # Express entry file
│   └── package.json
│
├── server.js                    # Full-Stack unified dev server entry
└── README.md
```

---

## 🎨 Clean Modern Light UI

- **Background Palette**: Crisp `#F8FAFC` slate background with pure `#FFFFFF` card surfaces.
- **Typography & High Contrast**: Slate-900 `#0F172A` headers, Slate-600 `#475569` body text, subtle Slate-200 `#E2E8F0` dividing lines.
- **Energetic Green Accents**: `#84CC16` (Lime) and `#10B981` (Emerald) highlights for active states, CTA buttons, and badges.
- **Branding**: Full brand identity updated to **Gym360**.

---

## 🗄️ MySQL Database Schema

All SQL schemas are located in `server/database/schema.sql`, featuring:
1. `members` (Bio-metrics, goals, joining fees, plans, workout & nutrition macros)
2. `trainers` (Staff roster, salaries, specializations, ratings)
3. `packages` (Pricing catalog, durations, tiers)
4. `invoices` (Billing ledger, payment modes: Cash/Bank)
5. `attendance` (Timestamped digital check-in records)
6. `inventory` (Supplements, gear, stock tracking, expiry)
7. `suppliers` (Vendor contacts & categories)
8. `purchases` (Procurement purchase orders)
9. `product_sales` (Retail POS sales logs)
10. `vouchers` (Accounting vouchers, day book entries)

---

## ⚡ REST API Endpoints

- `GET /api/dashboard/stats` - Summary KPI metrics, expiring memberships, and attendance.
- `GET /api/members` - Retrieve all members (supports `?search=` filter).
- `POST /api/members` - Enroll new member.
- `PUT /api/members/:id` - Update member bio-profile and workout plans.
- `DELETE /api/members/:id` - Delete member.
- `GET /api/billing` - Invoices and ledger entries.
- `POST /api/billing/quick` - Bulk membership collection with Cash/Bank breakdown.
- `GET /api/attendance` - Live check-in stream.
- `POST /api/attendance` - Timestamp check-in record.
- `GET /api/accounts/summary` - Consolidated day book, trial balance, and P&L.
# gym360-crm-app
