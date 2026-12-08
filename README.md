# Seller Dispatch Engine — Frontend (React + Vite)

A clean, minimalist SaaS dashboard built with **React + Vite** for the [Seller Dispatch Engine](https://github.com/iameet301/seller-dispatch-engine) Spring Boot backend. Designed for Indian e-commerce sellers (Meesho & Flipkart) to upload shipping label PDFs, track live dispatch analytics, export 4×6 thermal labels, manage SKU inventory, print warehouse pick-lists, and audit stock movements.

---

## Features

- **JWT Authentication:** Seller registration, login, protected routes, and automatic Axios Bearer token injection with `401` session handling.
- **Live Analytics & Charts:** KPI cards (Orders Parsed, Units Deducted, Low Stock Alerts, Active SKUs) paired with a **7-Day Dispatch Trend** bar chart and **Marketplace Split** donut chart powered by **Recharts**.
- **PDF Dropzone & 4×6 Thermal Export:** Drag-and-drop Meesho/Flipkart PDF uploader with SHA-256 duplicate protection feedback and one-click **Download 4×6 Labels** (cropped and SKU-sorted PDFs).
- **Inventory Management:** Full SKU CRUD, search, Low-Stock Only filter, manual **+ Restock**, **Customer/RTO Return**, and soft-delete archiving.
- **Printable Warehouse Pick-Lists:** Aggregated units-to-pack per batch with interactive packing checkboxes and print-optimized CSS (`@media print`).
- **Immutable Stock Ledger:** Paginated, SKU-filterable audit trail for every `RESTOCK`, `DISPATCH`, and `CUSTOMER_RETURN`.

---

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios, Recharts, Lucide Icons, Custom CSS
- **Backend API:** Spring Boot 4.2.0, Java 21, MySQL 8.0, Apache PDFBox 3.0.8 ([Backend Repo](https://github.com/iameet301/seller-dispatch-engine))

---

## Local Setup

1. **Start the Spring Boot backend** on `http://localhost:8080`.
2. **Clone, install dependencies, and start the dev server:**

```bash
git clone https://github.com/iameet301/seller-dispatch-ui.git
cd seller-dispatch-ui
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.