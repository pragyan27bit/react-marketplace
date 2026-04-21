# MarketHub — Online Marketplace

A production-ready online marketplace web application built with **React** and **Firebase**. Users can browse products, list items for sale, show interest in products, manage listings, and track their activity — all powered by real-time Firebase services.

![React](https://img.shields.io/badge/React-19-blue) ![Firebase](https://img.shields.io/badge/Firebase-v9+-orange) ![Vite](https://img.shields.io/badge/Vite-6-purple)

---

## 🧠 Problem Statement

**Who is the user?** Anyone looking to buy or sell products online — students, professionals, hobbyists.

**What problem does this solve?** Provides a trusted, user-friendly marketplace where sellers can list products with images and details, and buyers can discover, filter, and express interest — without the complexity of full e-commerce checkout.

**Why does it matter?** Peer-to-peer marketplaces reduce waste, enable affordable commerce, and build community trust.

---

## ✨ Features

### Core
- 🔐 **Authentication** — Email/Password + Google Sign-In with persistent sessions
- 📦 **Product CRUD** — Create, edit, and manage listings with multiple images
- 🔍 **Search & Filter** — By name, category, condition, and price range
- 💬 **Buyer Interest System** — "I'm Interested" button with database tracking
- 📊 **Dashboard** — Stats, activity timeline, and listing overview
- 👤 **User Profiles** — Avatar upload, name editing, and tabbed views

### Extra
- 🌙 **Dark Mode** — Toggle with localStorage persistence
- ❤️ **Wishlist** — Save/unsave products
- 📜 **Activity Logging** — Tracks CREATE, UPDATE, MARK_SOLD, SHOW_INTEREST
- 🔍 **Image Zoom** — Hover-to-zoom on product detail images
- 🔗 **Share Product** — Copy link to clipboard
- ♾️ **Load More Pagination** — Efficient Firestore pagination
- 💀 **Skeleton Loaders** — Smooth loading states everywhere
- 🎬 **Framer Motion Animations** — Page transitions, card animations
- 📱 **Fully Responsive** — Mobile, tablet, and desktop

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, React Router v6 |
| Build | Vite 6 |
| Backend | Firebase (Auth, Firestore, Storage) |
| State | React Context API |
| Animations | Framer Motion |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Styling | Vanilla CSS (custom design system) |

---

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.jsx       # Navigation with search, auth, dark mode
│   ├── ProductCard.jsx  # Product grid card
│   ├── ImageGallery.jsx # Image viewer with zoom
│   ├── FilterBar.jsx    # Category/condition/price filters
│   ├── StatusBadge.jsx  # Available/Sold/Reserved badges
│   ├── SkeletonLoader.jsx # Loading placeholders
│   ├── ProtectedRoute.jsx # Auth guard
│   └── Footer.jsx       # Site footer
├── pages/               # Route pages
│   ├── Home.jsx         # Hero + product grid
│   ├── Login.jsx        # Email/Google login
│   ├── Signup.jsx       # Registration
│   ├── ProductDetails.jsx # Full product view
│   ├── CreateListing.jsx  # New listing form
│   ├── EditListing.jsx    # Edit existing listing
│   ├── Profile.jsx      # User profile + tabs
│   └── Dashboard.jsx    # Stats + activity
├── context/             # Global state providers
│   ├── AuthContext.jsx   # Auth state
│   └── ThemeContext.jsx  # Dark/light mode
├── hooks/               # Custom React hooks
│   ├── useProducts.js   # Product fetching + filters
│   └── useFirestore.js  # Generic Firestore hook
├── services/            # Firebase business logic
│   ├── firebase.js      # Firebase initialization
│   ├── authService.js   # Auth operations
│   ├── productService.js # Product CRUD
│   ├── storageService.js # File uploads
│   ├── interestService.js # Buyer interest
│   ├── activityService.js # Activity logging
│   └── wishlistService.js # Wishlist operations
├── utils/
│   └── helpers.js       # Formatting, constants
├── App.jsx              # Routes + layout
├── main.jsx             # Entry point + providers
└── index.css            # Design system + themes
```

---

## 🚀 Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd react-endterm-project
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add Project** → name it → continue
3. Enable **Google Analytics** (optional) → Create Project

### 4. Enable Firebase services

#### Authentication
1. Go to **Authentication** → **Sign-in method**
2. Enable **Email/Password**
3. Enable **Google** (select support email → Save)

#### Firestore Database
1. Go to **Firestore Database** → **Create database**
2. Choose **Start in test mode** (for development)
3. Select a location → Enable

#### Storage
1. Go to **Storage** → **Get started**
2. Choose **Start in test mode** → Next → Done

### 5. Get Firebase config

1. Go to **Project Settings** (gear icon) → **General**
2. Scroll to **Your apps** → Click **Web** (</>) icon
3. Register app → Copy the config object

### 6. Create `.env` file

Copy `.env.example` to `.env` and fill in your Firebase config:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 7. Create Firestore indexes

The app uses composite queries. Firestore will prompt you to create indexes — click the link in the browser console error to auto-create them. Key indexes needed:

- `products`: `category` ASC, `createdAt` DESC
- `products`: `condition` ASC, `createdAt` DESC
- `products`: `sellerId` ASC, `createdAt` DESC
- `interests`: `userId` ASC, `productId` ASC
- `interests`: `productId` ASC, `createdAt` DESC
- `activityLogs`: `userId` ASC, `timestamp` DESC

### 8. Run the app

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌐 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

Add your environment variables in the Vercel dashboard under **Settings → Environment Variables**.

### Netlify

```bash
npm run build
```

Drag the `dist/` folder to [Netlify Drop](https://app.netlify.com/drop).

### Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

---

## 📋 React Concepts Used

### Core
- Functional Components, Props, Component Composition
- `useState`, `useEffect`, Conditional Rendering, Lists & Keys

### Intermediate
- Lifting State Up, Controlled Components
- React Router (nested routes, params, search params)
- Context API (AuthContext, ThemeContext)

### Advanced
- `useMemo`, `useCallback`, `useRef`
- `React.lazy` + `Suspense` (code splitting)
- Custom Hooks (`useProducts`, `useFirestore`)
- Performance optimization (memoized contexts, lazy loading)

---

## 📜 License

MIT
