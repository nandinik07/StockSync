<<<<<<< HEAD
# 📦 StockSync PRO

> **Next-Gen Inventory Management & Barcode Tracking Application**  
> Built with **React Native**, **Expo (v54)**, **Expo Camera**, and **Expo SQLite**.

---

## 🌟 Features

- 📊 **Real-Time KPI Dashboard**: Track Total Inventory Value ($), Low Stock alerts, Out-of-Stock counts, and Total catalog items in real-time.
- 📷 **Camera Barcode & QR Scanner**: Fullscreen scanner HUD with reticle target overlay, red laser guide, and flashlight torch toggle powered by `expo-camera`.
- 🏷️ **Category & Sorting Controls**: Filter items by categories (*Electronics, Groceries, Apparel, Office, Hardware, General*) or stock status (*Low Stock, Out of Stock*). Sort by *Newest*, *Name (A-Z)*, *Quantity*, or *Price*.
- 📱 **Visual Barcode Renderer**: Generates crisp, printable 1D barcode labels for every product directly inside the app.
- 💰 **Profit & Margin Calculator**: Automatically computes potential gross profit and margin percentages (`%`) per item and across your entire catalog.
- 📥 **CSV Export & Demo Data Seeder**: 1-click CSV export for Excel/Google Sheets, plus 1-tap demo inventory seeder for testing.
- ⚡ **Offline-First SQLite Database**: Powered by `expo-sqlite` with an in-memory fallback engine for web browser previews.

---

## 🛠️ Tech Stack

| Component | Technology |
| :--- | :--- |
| **Framework** | [React Native `0.81`](https://reactnative.dev/) & [Expo SDK `54`](https://expo.dev/) |
| **Camera & Scanning** | `expo-camera` (`CameraView`) |
| **Database** | `expo-sqlite` (SQLite3) |
| **UI Icons** | `@expo/vector-icons` (`Ionicons`) |
| **Styling** | React Native `StyleSheet` (Custom Deep Navy Slate Design System) |
| **Target Platforms** | Android, iOS, and Web |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or `yarn`
- [Expo Go App](https://expo.dev/go) installed on your Android or iOS device *(for mobile testing)*

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/nandinik07/StockSync.git
   cd StockSync
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## 💻 Running the App

### 🌐 1. Run in Web Browser
```bash
npx expo start --web
```
Open **`http://localhost:8081`** in Chrome, Edge, or Firefox.

### 📱 2. Run on Mobile Device via Expo Go
```bash
npx expo start
```
Scan the displayed **QR Code** using the **Expo Go** app on your phone.

### 🤖 3. Run on Android Emulator / Device
```bash
npm run android
```

---

## 📦 Building Standalone Android APK

StockSync PRO comes pre-configured with **EAS Build** (`eas.json`) to generate direct installable `.apk` files.

1. **Install EAS CLI globally:**
   ```bash
   npm install -g eas-cli
   ```

2. **Build the Android APK:**
   ```bash
   npx eas-cli build -p android --profile preview
   ```
*(Once complete, EAS will provide a direct download link and QR code to install the `.apk` on any Android device!)*

---

## 🗄️ Database Schema

The local SQLite table structure (`stocksync_v2.db`):

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  barcode TEXT NOT NULL UNIQUE,
  category TEXT DEFAULT 'General',
  quantity INTEGER DEFAULT 0,
  min_quantity INTEGER DEFAULT 5,
  cost_price REAL DEFAULT 0.0,
  selling_price REAL DEFAULT 0.0,
  location TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TEXT,
  updated_at TEXT
);
```

---

## 📁 Project Structure

```text
StockSync/
├── App.js                         # Main Application Entry & Dashboard UI
├── app.json                       # Expo & Native Android Manifest Config
├── eas.json                       # EAS Build Profile Configurations
├── package.json                   # Dependencies & Scripts
├── src/
│   └── components/
│       ├── BarcodeGraphic.js      # Visual Barcode Label Renderer
│       ├── ExportImportModal.js   # CSV Export, Import & Demo Data Seeder
│       ├── ItemCard.js            # Sleek Product Card Component
│       ├── MetricCard.js          # KPI Analytics Dashboard Card
│       ├── ProductDetailModal.js  # Product Specs, Financials & Restock
│       ├── ProductModal.js        # Add / Edit Product Wizard
│       ├── ScannerOverlay.js      # Fullscreen Camera Scanner HUD
│       └── database/
│           └── db.js              # SQLite Database API & Migration Engine
└── assets/                        # Icons, Splash Screen & Media
```

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
=======
# StockSync
>>>>>>> 4673c9626303d6a918366814b4d8f526a0b83f6a
