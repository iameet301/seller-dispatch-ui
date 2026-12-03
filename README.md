# Seller Dispatch Engine — Frontend (React + Vite)

A clean, minimalist SaaS dashboard built with **React 18 + Vite** for the [Seller Dispatch Engine](https://github.com/iameet301/seller-dispatch-engine) Spring Boot backend. Designed for Indian e-commerce sellers (Meesho & Flipkart) to upload shipping label PDFs, manage SKU inventory, print warehouse pick-lists, and audit stock movements.

## Features

- **JWT Authentication:** Seller registration, login, protected routes, and automatic Axios Bearer token injection with `401` session handling.
- **Dashboard & PDF Dropzone:** Live KPIs (Orders Parsed, Units Deducted, Low Stock Alerts, Active SKUs) plus drag-and-drop Meesho/Flipkart PDF upload with SHA-256 duplicate protection feedback.
- **Inventory Management:** Full SKU CRUD, search, Low-Stock Only filter, manual **+ Restock**, **Customer/RTO Return**, and soft-delete archiving.
- **Printable Warehouse Pick-Lists:** Aggregated units-to-pack per batch with interactive packing checkboxes and print-optimized CSS (`@media print`).
- **Immutable Stock Ledger:** Paginated, SKU-filterable audit trail for every `RESTOCK`, `DISPATCH`, and `CUSTOMER_RETURN`.

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios, Lucide Icons, Custom CSS
- **Backend API:** Spring Boot 4.2, Java 21, MySQL 8.0, Apache PDFBox 3.0.8 ([Backend Repo](https://github.com/iameet301/seller-dispatch-engine))

## Local Setup

1. **Start the Spring Boot backend** on `http://localhost:8080`.
2. **Install dependencies & run the frontend:**
   ```bash
   git clone [https://github.com/iameet301/seller-dispatch-ui.git](https://github.com/iameet301/seller-dispatch-ui.git)
   cd seller-dispatch-ui
   npm install
   npm run dev
   