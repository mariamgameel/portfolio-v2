# Mariam Gameel — 3D Developer Portfolio & Private Admin Dashboard

An enchanted dusk-sky 3D developer portfolio paired with a private Supabase-backed Admin Dashboard for managing projects, application screenshots, skills, experience, education, certifications, contact details, and CV PDF files without editing source code.

## Tech Stack

- **Frontend:** Vite, React 19, TypeScript, React Router, Tailwind CSS v4
- **3D & Motion:** Three.js, React Three Fiber, Drei, GSAP
- **Backend / Auth / Storage:** Supabase (PostgreSQL + Row Level Security + Auth + Storage)
- **Validation:** Zod
- **Deployment Target:** Vercel (free Hobby tier) + Supabase (free tier)

---

## 1. Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file from the template:

   ```bash
   cp .env.example .env
   ```

3. Fill in `.env` with your Supabase **Project URL** and **Anon (public) Key** *(never place `service_role` keys in frontend files)*:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

> **Offline / Fallback behavior:** If `.env` is not configured yet or Supabase is unreachable, the public portfolio automatically falls back to the typed CV snapshot in `src/data/seedFallback.ts` so the public site remains viewable.

---

## 2. Supabase Setup (Database, Storage & Single Admin Account)

1. Create a free project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** in your Supabase Dashboard and run:
   - First: [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql)
   - Second: [`supabase/seed.sql`](./supabase/seed.sql)
3. Verify **Storage Buckets** created by the migration:
   - `portfolio-media` (public read, admin-only write, `png`/`jpeg`/`webp`, max 5 MB)
   - `portfolio-docs` (public read, admin-only write, `pdf`, max 10 MB)
4. **Disable Public Registration:**
   - Go to **Authentication → Providers → Email** (or **Authentication → Sign In / Up**) and disable **Allow new users to sign up** so visitors cannot register accounts.
5. **Create Your Single Admin Account:**
   - Go to **Authentication → Users → Add user → Create new user**.
   - Enter your email and a strong password, and mark **Auto Confirm User**.
   - Copy the new user's **UUID** (`id`), then run this SQL in the **SQL Editor**:

     ```sql
     INSERT INTO public.admin_users (user_id, email)
     VALUES ('PASTE-YOUR-USER-UUID-HERE', 'mariamgameel51@gmail.com');
     ```

6. Sign in at `/admin/login`. Only users listed in `public.admin_users` pass RLS write checks and admin route authorization.

---

## 3. Uploading Project Screenshots & Missing Links

The initial seed intentionally leaves project screenshots empty for **HRMS**, **Pediatric Handover System**, and **Friend_Me**, and leaves unverified URLs blank.

After signing in to `/admin`:
- Open **Projects → Edit** on any project to upload multiple application screenshots, reorder them, set a thumbnail, and add GitHub or Live Demo URLs.
- Open **Certifications** to attach certificate images or verified credential URLs.
- Open **CV & Files** to upload a replacement CV PDF at any time.

---

## 4. Vercel Deployment (Free Hobby Tier)

1. Push this repository to GitHub (`.env` is gitignored).
2. Import the project in [Vercel](https://vercel.com/).
3. Configure **Environment Variables** in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. `vercel.json` is already included to rewrite `/admin`, `/admin/login`, and all client routes to `/index.html`.
5. In Supabase **Authentication → URL Configuration**, add your Vercel deployment URL (e.g., `https://your-portfolio.vercel.app`) to **Site URL** and **Redirect URLs**.

---

## 5. Free-Tier Limitations & Operational Notes

- **Supabase Free Tier:**
  - **7-Day Inactivity Auto-Pause:** Free Supabase databases pause after 7 consecutive days with zero API requests (waking takes ~1–2 minutes from the Supabase dashboard). The portfolio includes a typed fallback (`src/data/seedFallback.ts`) so visitors still see your portfolio if the database is asleep, and you can export a full JSON backup anytime under **Admin → Settings**.
  - **Quotas:** 500 MB PostgreSQL database, 1 GB Storage, 5 GB bandwidth egress/month, 50,000 MAU. Uploaded images are automatically resized/compressed client-side to WebP (`max 1600px`) to conserve storage and egress.
- **Vercel Free (Hobby) Tier:**
  - 100 GB bandwidth/month, intended for personal/non-commercial portfolio hosting.
