# Shopsify — E-Commerce Web Application

Shopsify is a responsive, Meesho-inspired e-commerce web application built with **React, TypeScript, Redux Toolkit, Tailwind CSS, Firebase (Auth & Cloud Firestore)**, and a **Node.js / Express + Razorpay** payment backend.

---

## Features

* **Google Authentication:** Sign in and sign out seamlessly using Firebase Google Authentication.
* **Product Catalog & Discovery:**
  * Browse products across 9 categories (`Women's wear`, `Men's wear`, `Kid's wear`, `Purses`, `Shoes`, `Toys`, `Jwellery`, `Electronics`, `Beauty Products`).
  * Live **search**, **category pill filtering**, and **price sorting** (Latest, Low to High, High to Low).
* **Real-Time Stock Management:**
  * Displays **Out of Stock** and **Only X left** badges on product cards and detail pages.
  * Prevents adding out-of-stock items or exceeding available inventory in the cart.
  * Automatically deducts purchased quantities from Firestore via a transaction upon successful checkout.
* **Persistent Shopping Cart & Checkout:**
  * Cart state persisted with `redux-persist`, live subtotal & delivery charge calculation, and Razorpay test checkout integration.
* **Order History (`My Orders`):**
  * Logged-in customers can view their past orders, quantities, item totals, and revisit purchased products.
* **Admin Product Publishing (`New Item`):**
  * Owner-restricted page (`REACT_APP_OWNER_EMAIL`) to publish new products with title, category, optional description, price, and stock quantity.
  * **Zero-billing image pipeline:** Supports **Google Drive / direct image URLs** (auto-converting Drive share links to embeddable thumbnail URLs), **Cloudinary / ImgBB** via optional environment variables, or automatic **client-side `<canvas>` compression** stored directly in Firestore, with bundled local asset fallbacks in `client/public/assets/`.

---

## Tech Stack

* **Frontend (`client/`):** React 18, TypeScript, Redux Toolkit, Redux Persist, React Router v6, Tailwind CSS, Framer Motion, Lottie Web, React Toastify
* **Database & Auth:** Firebase Authentication, Cloud Firestore
* **Backend (`server/`):** Node.js, Express, Razorpay SDK

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Dhruvi2416/E-Commerece.git
cd E-Commerece
```

### 2. Run the Frontend (`client`)

```bash
cd client
npm install
npm start
```

To create a production build:

```bash
npm run build
```

*(Optional)* Configure free external image hosting in `client/.env` if you prefer CDN URLs over compressed Firestore images:

```env
REACT_APP_CLOUDINARY_CLOUD_NAME=your_cloud_name
REACT_APP_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
# or
REACT_APP_IMGBB_API_KEY=your_imgbb_api_key
```

### 3. Run the Payment Backend (`server`, Optional)

The frontend points to the hosted Razorpay backend by default (`https://shopsify-backend.onrender.com`). To run the payment server locally instead:

```bash
cd server
npm install
npm run dev
```

---

## Project Structure

```text
E-Commerece/
├── client/                  # React + TypeScript frontend
│   ├── public/
│   │   ├── assets/          # Bundled category & fallback product images
│   │   └── _redirects       # Netlify SPA routing fallback
│   └── src/
│       ├── components/      # Header, Home, Product Grid, Cart, Payment, Orders, Admin Create
│       ├── data/            # Category definitions & Firestore helper functions
│       ├── redux-toolkit/   # Store & product/cart slice
│       └── utils/           # Image resolver, Google Drive URL normalizer & uploader
└── server/                  # Express + Razorpay order & verification API
```

---

## Deployment

* **Frontend:** Deployed on Netlify (`Build command: cd client && npm install && CI=false npm run build`, `Publish directory: client/build`).
* **Live Link:** https://payment--visionary-mousse-6a4cbe.netlify.app/
