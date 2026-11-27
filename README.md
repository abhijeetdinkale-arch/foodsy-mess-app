# Foodsy (MessMate)

Mobile-first hostel mess, campus food discovery, and meal booking web + Android (Capacitor) app built with React, TypeScript, Tailwind CSS, and Supabase.

## Features
- Daily mess menus & special food catalog (`src/data/`, `src/components/`)
- User authentication, shop discovery, and meal bookings (`src/hooks/`, `src/services/`, `src/lib/supabase.ts`)
- Offline-ready PWA support & Capacitor Android shell (`android/`, `capacitor.config.ts`)

## Setup
```sh
npm install
cp .env.example .env.local
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (optional GEMINI_API_KEY)
npm run dev
```

## Build & Android Sync
```sh
npm run build
npx cap sync android
```
