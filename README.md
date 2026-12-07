# MetShake — Hybrid Social-Commerce & Reverse Marketplace

**"Meet Socially. Shake Hands on Real Deals."**

MetShake is a responsive, light/dark-themed hybrid social-commerce and reverse marketplace web application built with React, TypeScript, Tailwind CSS, and Lucide React icons.

## Key Implemented Capabilities

1. **Splash & Role-Based Onboarding**
   - Animated MetShake splash screen leading into a full-screen role selector (**I'm a Buyer** / **I'm a Seller**) with Demo Google, Email, Phone, Signup, and Password Reset flows.
2. **Strict Buyer / Seller Feed Separation**
   - Enforced in central logic (`src/utils/marketplaceLogic.ts`): Buyer Mode strictly renders Seller Listings, Seller Stories, and Seller Contacts; Seller Mode strictly renders Buyer Requirements, Buyer Stories, and Buyer Contacts.
3. **GPS & 3-Step Cascading Location Selector**
   - Uses `navigator.geolocation` + reverse-geocoding adapter (`src/services/adapters.ts`) with graceful fallback to a manual Country → City → Area selector (including Karachi neighborhoods such as Malir, DHA, Gulshan-e-Iqbal, Clifton, North Nazimabad, PECHS, Saddar).
4. **4-Level Geographic Waterfall Feed**
   - Level 1: Exact selected Area
   - Level 2: Other Areas in the same City
   - Level 3: Other Cities in the same Country
   - Level 4: Nearby & Worldwide Deals
5. **Separated Products & Services Taxonomies**
   - Dedicated Products vs. Services tabs and category filters so unrelated items never mix.
6. **Social Feed, Watch / Reels & Groups**
   - Stories carousel + viewer, 7-reaction picker, nested comment replies, video/reel previews with in-app saving (no public download button), and community groups.
7. **Deal Messenger, Ads Manager & Protected Super Admin**
   - Floating mini chat windows with **Send Price Offer**, **Share Location**, **Confirm Deal**, and **Shake Deal** quick actions, PKR Ads Manager (demo mode), and role-protected Super Admin moderation console.

## Local Development

```bash
npm install
npm run dev
```

## Production Integration Notes

Configure environment variables in `.env` (see `.env.example`):
- **Supabase**: Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` and wire `src/services/adapters.ts` to Supabase Auth, PostgreSQL tables, and Realtime channels.
- **ImgBB**: Set `VITE_IMGBB_API_KEY` inside a server-side proxy or edge function for image uploads.
- **Cloudflare R2 & Pages**: Set `VITE_CLOUDFLARE_R2_PUBLIC_URL` for video reel delivery and deploy the static bundle (`npm run build` → `dist/`) to Cloudflare Pages.
