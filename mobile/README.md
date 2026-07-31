# Free From Expectation — mobile app

A thin Expo (React Native) shell that wraps the live web app in a native WebView,
so the phone app is **exactly** the website — same map, same everything — with a
home-screen icon, splash, safe-area handling, and pull-to-refresh.

This is a separate project from the web app. It is **not** built by the web
(Vite) build. The web app is deployed separately (Lovable); this app just loads it.

---

## 1. One-time setup

```bash
cd mobile
npm install
npx expo install --fix   # aligns react-native / webview to your Expo SDK
```

Then open `App.js` and set **`SITE_URL`** to your deployed site (your Lovable URL
or a custom domain). The app shows whatever is live at that URL, so remember to
**deploy the web app** first.

## 2. Quick test (no build, ~1 min)

```bash
npx expo start
```

Install **Expo Go** from the App Store, scan the QR code, and the app opens on your
phone. Great for iterating. (Expo Go can't hold a custom app icon — that comes with
a real build below.)

## 3. Install it as a real app on your iPhone (your Apple dev account)

**Everything below runs from inside `mobile/`, not the repo root.** (`eas.json` with
the build profiles is already here.)

**A) EAS build (no Mac needed) — recommended**

Use the **preview** profile: it produces a standalone app (JS bundled in) that just
runs — no Metro server needed. (A *development* build needs `expo-dev-client` + a
running dev server, which is why the earlier attempt asked to install it.)

```bash
cd mobile
npm install -g eas-cli
eas login                          # your Expo account
eas device:create                  # register your iPhone (ad-hoc install) — once
eas build --platform ios --profile preview
```

When it finishes, EAS gives you a QR/link to install the signed app on the iPhone
you registered. It stays installed, signed with your Apple account.

**B) Local build (Mac + Xcode)**

```bash
cd mobile
npx expo run:ios --device      # builds & installs to a connected iPhone
```

Xcode signs it with your Apple account (set your Team in signing the first time).

---

## Notes

- **App icon / splash:** custom Paper & Ink assets are in `assets/` (`icon.png`,
  `adaptive-icon.png`, `splash.png`) and wired up in `app.json` — the "ffe." mark.
  Regenerate them any time with `node scripts/make-icons.mjs` (after
  `npm i -D @resvg/resvg-js`).
- **Bundle id:** `com.pranavkrishnan.freefromexpectation` in `app.json` — change if
  you like before your first build.
- **Offline:** the app loads the live site, so it needs a connection (the data —
  map, blog — is online anyway). We can bundle the built web assets inside the app
  later for instant/offline load if you want.
- **Admin:** the account bubble works inside the app too, so you can sign in and fix
  things from your phone.
