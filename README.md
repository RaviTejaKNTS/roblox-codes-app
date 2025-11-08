# Bloxodes Mobile (Expo)

React Native application built with Expo Router that surfaces the same Roblox code data that powers the Next.js site.

## Features
- Home screen listing published games with active code counts (backed by the shared `game_code_stats` Supabase view).
- In-app search with client-side filtering.
- Game detail screen that groups codes by status (Active, Check, Expired) and links back to the full web guide.
- Shared Supabase login (no auth persistence) so the app respects existing RLS policies.

## Getting Started
1. Install dependencies (requires Node 18+): `npm install`
2. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
   Populate:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_WEB_BASE_URL` (optional, defaults to `https://bloxodes.com`)
3. Start the Expo dev server:
   ```bash
   npm run start
   ```
4. Press `a` for Android emulator, `i` for iOS simulator, or scan the QR code with Expo Go.

## Project Structure
- `app/` – Expo Router entry points for the home and game detail screens.
- `src/api/` – Supabase data access (games and codes).
- `src/features/games/` – UI components for game listings and code sections.
- `src/lib/` – Supabase client bootstrap.
- `src/utils/` – Helpers for env handling and date formatting.

## Next Steps
1. Add persistent storage (e.g., React Query cache hydration + AsyncStorage) for offline support.
2. Introduce Supabase Auth if you plan to sync favorites or notifications.
3. Configure Expo OTA/Build profiles and provide branded app icons inside `assets/`.
