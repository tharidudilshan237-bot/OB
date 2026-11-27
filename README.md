# OB TRACK – Smart OB Operations & Equipment Management System

**Organization:** Ads Art (Pvt) Ltd  
**Target Platform:** Client-Side Single Page Web Application (GitHub Pages Compatible)  
**Primary System Operator:** Tharidu  
**Executive Authorization Officer:** Dilipa  

---

## 📡 Overview

**OB TRACK** is a lightweight, responsive broadcast gear operations and multi-location inventory management web application. Engineered specifically for **Ads Art (Pvt) Ltd**, it provides complete operational oversight across four designated Outside Broadcast (OB) units:

1. **LN OB**
2. **LO OB**
3. **NA Bus – Setup 1**
4. **NA Bus – Setup 2**

---

## 📁 Repository Structure

```text
/
├── index.html          # SPA HTML Structure & 14 View Containers
├── css/
│   └── style.css       # Broadcast Dark Navy Visual Theme & Responsive Styles
├── js/
│   ├── store.js        # Data Layer: LocalStorage Engine & 12 Collections
│   └── app.js          # Application Controller: Router, Events & Logic
└── README.md           # Documentation & GitHub Pages Deployment Guide
```

---

## 🚀 GitHub Pages Deployment Guide

Publishing OB TRACK online for free is simple using **GitHub Pages**:

1. **Create Repository:** Create a new repository on GitHub (e.g., `ob-track`).
2. **Upload Files:** Upload or push all files from this repository folder into the `main` branch.
3. **Configure Pages:**
   - Go to **Settings** > **Pages** in your GitHub repository.
   - Under **Build and deployment** > **Source**, select `Deploy from a branch`.
   - Set Branch to `main` and Folder to `/ (root)`.
   - Click **Save**.
4. **Access System:** After 1-2 minutes, GitHub will generate your live web application link (e.g., `https://<username>.github.io/ob-track/`).

---

## ✨ Core Features & Modules (14 Views)

* **Operational Dashboard:** Real-time KPI summaries & 4-location stock status breakdown.
* **Inventory Master:** 5-state stock conservation (`Available`, `In Use`, `Outside`, `Under Repair`, `Missing`).
* **Production Manager:** Multi-item batch gear issuance & dynamic checklist reconciliation.
* **Inter-OB Transfers:** Reallocate stock balances between OB units cleanly.
* **Security Gate Pass:** Outward dispatch tracking supporting item-level source states & partial returns.
* **Live Fault Logger & Tag-Out:** Malfunction logging with hardware isolation controls.
* **Repair & Maintenance:** Track internal maintenance and external vendor repairs.
* **Inward & Outward Rentals:** Isolated inward supplier rentals (does not pollute owned stock figures).
* **Missing Equipment Register:** Investigation lifecycle supporting recovery or authorized write-offs.
* **Staff Attendance Logger:** Daily crew presence & role logging.
* **Universal Audit History:** Immutable event logging across all operations.
* **Executive Reports:** Print-ready operational summaries for Dilipa (`window.print()` & CSV export).
* **JSON Backup Engine:** 4-stage validation engine for complete manual state export and disaster recovery.

---

## 🛠 Tech Stack

* **Front-End:** Pure Semantic HTML5, CSS3 Custom Properties, Modern Modular JavaScript (ES6+).
* **Storage:** Client-side Browser `localStorage` API (`ob_track_*` namespace).
* **Dependencies:** Zero external server runtimes, databases, or third-party npm packages required.

---
© Ads Art (Pvt) Ltd. All rights reserved.
