# ReturnWise
Every Purchase. Protected.

A front end for managing things you have already bought: orders, return windows, refunds, warranties, invoices and repairs. It runs on mock data. It has no backend and no retailer or manufacturer integrations.

## Run it
Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev          # http://localhost:5173
    npm run build        # production build in dist/
    npm run preview      # serve that build
    npm run build:single # one self-contained HTML file in dist-single/

When you deploy `dist/`, configure the host to serve `index.html` for unknown paths so deep links work.

## Structure

    src/
      main.jsx, App.jsx      entry point and routes
      services/authService.js  mock sign-in + Spring Security REST calls
      hooks/useAuth.jsx        current user, login, register, logout
      components/ProtectedRoute, ProfileMenu, AuthFields, AuthVisual
      layouts/AuthLayout.jsx   shared layout for the three sign-in pages
      pages/Login, Signup, ForgotPassword
      data/mockData.js       sample purchases, repairs and policies
      services/
        purchaseService.js   the only data API the UI calls (mock + Spring Boot REST)
        apiClient.js         fetch wrapper
        mockDb.js            in-memory store saved to localStorage
      hooks/useStore.jsx     shared data, actions and toasts
      utils/                 dates, status rules, eligibility rules
      components/            reusable UI
      layouts/AppLayout.jsx  sidebar, top bar, reminders
      landing/               Hero, Journey, Features
      pages/                 one file per screen
      styles/                base (tokens), landing, app

## Important components
- **ProductArt** draws the vector product images. Set `image: '/photos/x.jpg'` on a purchase to use a real photo.
- **ui.jsx** has Modal, Counter, Progress, Badge, Tabs, Empty, Skeletons, Field and PageHead.
- **PurchaseCard** is the grid and list card on My Orders.
- **ReturnTimeline** and **ReturnActions** show and update return progress. Actions only record what you did; nothing is sent to a retailer.
- **AddProductModal** validates and creates a purchase.
- **useStore().run(service => ..., message)** calls a service, reloads data and shows a toast.
- **utils/status.js** works out return and warranty state from dates.
- **utils/eligibility.js** is the SmartAssist rule engine. It is rules, not an AI model.

## 3D scenes
All 3D code is in `src/three/`. Pages use only `<Stage3D scene="..." />`, which loads a scene when it scrolls into view, so the 3D libraries never slow the first page. Models are built from Three.js shapes (no downloaded files). If WebGL is missing or a scene fails, a flat picture shows instead. `stages.js` lists the packing steps, and `scenes/ReturnScene.jsx` is the packing animation.

## Demo limits
- Data is saved per browser. Settings can reset it.
- Uploaded invoice files can be previewed only until the page is reloaded.
- Reminder preferences are saved, but nothing is emailed or pushed.
- Sign-in is a temporary mock. It accepts any well-formed details and protects nothing.
- Warranty terms are sample text.

## Backend
This folder is the front end only. The backend is a separate project: Java, Spring Boot, Spring Data JPA and MySQL.
See [docs/API.md](docs/API.md) for the endpoints, JSON bodies, entities and the order to build them in.
