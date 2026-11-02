# BlinkMoney - Reimagined MVP

A fully navigable frontend prototype of a redesigned BlinkMoney app, built with React Native and Expo.

No backend. No auth. No real payments. All data is mocked. Every screen is navigable.

Product teardown deck: [BlinkMoney Product Teardown](https://docs.google.com/presentation/d/14P6eyqAWQ1sY6-d1ct6YHQMcHDrjjeT-/edit?usp=sharing&ouid=112442343724317804207&rtpof=true&sd=true)

---

## What This Is

BlinkMoney is an Indian fintech app concept that helps users:

- **Save** - daily SIPs into a diversified portfolio of Stocks, Gold, and Fixed Deposits.
- **Borrow** - instant credit against those investments at 9.99% p.a., without selling them.

This MVP reimagines the app from scratch based on UX, compliance, engagement, conversion, and GTM improvements.

---

## How To Run The App

There are two ways to try the MVP. Pick whichever suits you.

### Option 1: Open It In Your Browser (No Install)

**Live link: https://sauravbuilds.github.io/BlinkMoney-MVP/**

Open it in any modern browser (Chrome, Edge, Safari, Firefox) and share it with anyone. No Node.js, Expo or Expo Go needed.

You can also download [BlinkMoney-Phone.html](BlinkMoney-Phone.html) and open it directly from your computer.

- On a laptop or desktop, the app appears inside a phone frame. Click to tap, scroll with the mouse wheel or drag.
- On a phone, open the same file and the app fills the screen.
- The bar at the bottom of the phone frame works as the Android back gesture. There are also Back and Restart buttons beside it.
- It runs the same `App.js` as the Expo app, so screens, flows and mock data are identical.
- It needs an internet connection to load React and the Roboto font.

If you change `App.js`, rebuild the HTML with:

```bash
node web/build.js
```

### Option 2: Run It With Expo Go

Use this to run the real React Native app on your phone.

#### Prerequisites

- Node.js 18 or above
- Expo Go app installed on your phone
- Phone and laptop on the same Wi-Fi network

#### Install Dependencies

```bash
npm install
```

#### Run On Phone With Expo Go

```bash
npx expo start
```

Then scan the QR code:

- Android: scan using the Expo Go app
- iOS: scan using the Camera app

If Expo says port `8081` is already being used and asks to use another port, choose `yes`.

#### If The QR Code Does Not Connect

Use tunnel mode:

```bash
npx expo start --tunnel
```

Then scan the new QR code.

#### Android Emulator Or iOS Simulator

Only use these if you already have an emulator/simulator set up:

```bash
npx expo start --android
```

or

```bash
npx expo start --ios
```

If no Android device/emulator is connected, `--android` can show this error:

```text
No Android connected device found
```

That is normal. For a simple demo, use:

```bash
npx expo start
```

and scan the QR code in Expo Go.

#### Do Not Run Web

This project is configured as a mobile Expo app. Do not run:

```bash
npx expo start --web
```

Web dependencies are intentionally not installed, so `--web` will show a missing dependency error.

---

## Screens And Navigation

### Bottom Navigation

| Tab | What it does |
|---|---|
| Home | Portfolio dashboard for returning users or marketing view for new users |
| Save | Portfolio stats, active SIPs, and SIP setup flow |
| Borrow | Credit dashboard with locked, eligible, and active loan states |
| Rewards | Referral program with invite code, tracker, and leaderboard |

### Profile

Tap the **SS avatar** in the top-left of the Home screen. Profile is intentionally not in the bottom navigation.

### Main Screens

- Home
- Save
- Borrow
- Rewards
- Profile
- Account details
- Security & Privacy
- Support & FAQs
- Asset detail screens
- SIP setup flow
- KYC flow
- Borrow application flow

---

## Demo Switches

Each main tab includes demo state toggles so the prototype can show multiple user states without real backend data.

- **Home** - Returning user / New user
- **Save** - Active SIP / Empty
- **Borrow** - Eligible / Locked / Loan

---

## Design System

| Token | Value |
|---|---|
| Background | `#F7F3EA` |
| Card | `#FFFFFF` |
| Elevated card | `#F0EBDD` |
| Accent | `#76B947` |
| Gold | `#D4A853` |
| Text primary | `#152B1D` |
| Text secondary | `#69786E` |
| Border | `#D9DEC9` |
| Danger | `#E05252` |
| Success | `#2F8F55` |

---

## Mock Data

| Field | Value |
|---|---|
| User | Saurav Kumar Suman |
| Phone | 95······41 |
| PAN | PN······0M |
| Bank | HDFC Bank ·· 4521 |
| Referral code | SAURAV47 |
| Portfolio value | ₹10,00,000 |
| Stocks | ₹6,50,000 |
| Gold | ₹2,10,000 |
| FD | ₹1,40,000 |
| XIRR | 12.4% |
| Credit available | ₹5,00,000 |
| Active SIP | ₹100/day |

---

## Dependencies

| Package | Version |
|---|---|
| expo | ~54.0.0 |
| react | 19.1.0 |
| react-native | 0.81.5 |
| expo-linear-gradient | ~15.0.8 |
| react-native-svg | 15.12.1 |

---

## Compliance Note

This is a frontend-only prototype and not a real investment product.

The AMFI disclaimer appears on investment/return-related screens:

> Mutual fund investments are subject to market risks. Read all scheme related documents carefully. Past performance does not guarantee future results.

---

## Project Structure

```text
BlinkMoney-MVP/
├── App.js
├── BlinkMoney-Phone.html
├── index.html
├── index.js
├── app.json
├── babel.config.js
├── package.json
├── package-lock.json
├── web/
│   ├── build.js
│   ├── rn-shim.js
│   └── template.html
└── assets/
    └── icons/
        ├── home.png
        ├── save.png
        ├── borrow.png
        ├── reward.png
        ├── logout.png
        └── whatsapp.png
```
